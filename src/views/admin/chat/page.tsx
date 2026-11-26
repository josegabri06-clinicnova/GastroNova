import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { arePhonesEqual, formatPhoneDisplay } from '@/lib/chat-store';
import TemplateModal, { TemplateType } from './components/TemplateModal';
import { useCurrentUser } from '@/hooks/useCurrentUser';
import { authFetch } from '@/lib/auth-fetch';

interface ChatMessage {
  id: string;
  phone: string;
  sender: 'patient' | 'bot' | 'human_agent';
  text: string;
  created_at: string;
  metadata?: any;
}

interface ChatConversation {
  id: string;
  phone: string;
  patient_name: string;
  last_message: string;
  last_sender: 'patient' | 'bot' | 'human_agent';
  last_message_at: string;
  human_takeover: boolean;
  human_takeover_until: string | null;
  unread_count: number;
  next_appointment?: {
    id_cita: number;
    fecha: string;
    hora: string;
    motivo: string;
    doctor: string;
    estado: string;
  } | null;
}

export default function ChatPage() {
  const { user: currentUser } = useCurrentUser();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const phoneParam = searchParams.get('phone') || '';

  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [selectedPhone, setSelectedPhone] = useState<string>(phoneParam);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loadingConvs, setLoadingConvs] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [sendingFlow, setSendingFlow] = useState(false);
  const [inputText, setInputText] = useState('');
  const [filterType, setFilterType] = useState<'all' | 'human' | 'bot'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showPatientDrawer, setShowPatientDrawer] = useState(false);

  // Estados para el Modal de Plantillas y Flows de Meta
  const [templateModalOpen, setTemplateModalOpen] = useState(false);
  const [selectedTemplateType, setSelectedTemplateType] = useState<TemplateType>('reminder_24h');
  const [actionNotice, setActionNotice] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  // Modo móvil: 'list' (lista de chats) vs 'chat' (conversación individual abierta)
  const [mobileView, setMobileView] = useState<'list' | 'chat'>(() => {
    return phoneParam ? 'chat' : 'list';
  });

  const messagesEndRef = useRef<HTMLDivElement>(null);
  const isInitialLoad = useRef(true);

  // Cargar lista de conversaciones sin parpadeos
  const fetchConversations = async (silent = false) => {
    if (!silent && isInitialLoad.current) setLoadingConvs(true);
    try {
      const res = await authFetch('/api/chat/conversations');
      const data = await res.json();
      if (data.success && Array.isArray(data.conversations) && data.conversations.length > 0) {
        setConversations(data.conversations);
        if (!selectedPhone && data.conversations.length > 0) {
          setSelectedPhone(data.conversations[0].phone);
        }
      }
    } catch (err) {
      console.error('[ChatPage] Error cargando conversaciones:', err);
    } finally {
      if (!silent) setLoadingConvs(false);
      isInitialLoad.current = false;
    }
  };

  // Cargar mensajes de la conversación seleccionada de forma persistente
  const fetchMessages = async (phone: string, silent = false) => {
    if (!phone) return;
    if (!silent) setLoadingMessages(true);
    try {
      const res = await authFetch(`/api/chat/messages?phone=${encodeURIComponent(phone)}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.messages)) {
        // En polling silencioso, no pisar si viene vacío y ya teníamos mensajes
        if (silent && data.messages.length === 0 && messages.length > 0) {
          return;
        }
        setMessages(data.messages);
      }
    } catch (err) {
      console.error('[ChatPage] Error cargando mensajes:', err);
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, []);

  useEffect(() => {
    if (selectedPhone) {
      fetchMessages(selectedPhone);
      setSearchParams({ phone: selectedPhone }, { replace: true });
    }
  }, [selectedPhone]);

  // Polling suave en segundo plano (cada 8 segundos)
  useEffect(() => {
    const timer = setInterval(() => {
      fetchConversations(true);
      if (selectedPhone) {
        fetchMessages(selectedPhone, true);
      }
    }, 8000);
    return () => clearInterval(timer);
  }, [selectedPhone]);

  // Auto-scroll al final de mensajes
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // Resolución determinista de la conversación activa (nunca null si hay un teléfono seleccionado)
  const currentConv: ChatConversation | null = (() => {
    if (!selectedPhone) return conversations[0] || null;
    const found = conversations.find((c) => arePhonesEqual(c.phone, selectedPhone));
    if (found) return found;

    // Si aún no está en la lista pero fue seleccionado por URL/agenda
    return {
      id: `conv-${selectedPhone}`,
      phone: selectedPhone,
      patient_name: formatPhoneDisplay(selectedPhone),
      last_message: 'Conversación en vivo',
      last_sender: 'patient',
      last_message_at: new Date().toISOString(),
      human_takeover: false,
      human_takeover_until: null,
      unread_count: 0,
      next_appointment: null,
    };
  })();

  // Seleccionar conversación (en móvil cambia la vista a 'chat')
  const handleSelectConversation = (phone: string) => {
    setSelectedPhone(phone);
    setMobileView('chat');
  };

  // Enviar mensaje
  const handleSendMessage = async (textToSend?: string) => {
    const text = textToSend || inputText;
    if (!text.trim() || !selectedPhone || sending) return;

    setSending(true);
    const tempText = text.trim();
    if (!textToSend) setInputText('');

    try {
      const res = await authFetch('/api/chat/send', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: selectedPhone,
          text: tempText,
          pauseBotMinutes: 60,
        }),
      });
      const data = await res.json();
      if (data.success && data.message) {
        setMessages((prev) => [...prev, data.message]);
        setConversations((prev) =>
          prev.map((c) =>
            arePhonesEqual(c.phone, selectedPhone)
              ? {
                  ...c,
                  last_message: tempText,
                  last_sender: 'human_agent',
                  last_message_at: new Date().toISOString(),
                  human_takeover: true,
                }
              : c
          )
        );
      }
    } catch (err) {
      console.error('[ChatPage] Error enviando mensaje:', err);
    } finally {
      setSending(false);
    }
  };

  // Alternar Takeover del Bot
  const handleToggleTakeover = async () => {
    if (!selectedPhone || !currentConv) return;
    const newActive = !currentConv.human_takeover;

    try {
      const res = await authFetch('/api/chat/takeover', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: selectedPhone,
          active: newActive,
          pauseMinutes: 60,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setConversations((prev) =>
          prev.map((c) =>
            arePhonesEqual(c.phone, selectedPhone)
              ? {
                  ...c,
                  human_takeover: data.human_takeover,
                  human_takeover_until: data.takeover_until,
                }
              : c
          )
        );
      }
    } catch (err) {
      console.error('[ChatPage] Error alternando takeover:', err);
    }
  };

  // Enviar cualquier Plantilla o Flow Oficial de Meta y reactivar Bot
  const handleSendTemplate = async (
    type: TemplateType = 'booking',
    customDetails?: any
  ): Promise<boolean> => {
    if (!selectedPhone || sendingFlow) return false;
    setSendingFlow(true);
    try {
      const res = await authFetch('/api/chat/send-flow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: selectedPhone,
          type,
          restaurantId: currentUser?.id_restaurante || 1,
          customDetails,
        }),
      });
      const data = await res.json();
      if (data.success && data.message) {
        setMessages((prev) => [...prev, data.message]);
        setConversations((prev) =>
          prev.map((c) =>
            arePhonesEqual(c.phone, selectedPhone)
              ? {
                  ...c,
                  last_message: data.message.text,
                  last_sender: 'bot',
                  last_message_at: new Date().toISOString(),
                  human_takeover: false,
                }
              : c
          )
        );
        setActionNotice({ text: data.label || 'Plantilla oficial enviada con éxito', type: 'success' });
        setTimeout(() => setActionNotice(null), 4000);
        return true;
      } else {
        setActionNotice({ text: data.error || 'Error al enviar la plantilla', type: 'error' });
        setTimeout(() => setActionNotice(null), 5000);
        return false;
      }
    } catch (err: any) {
      console.error('[ChatPage] Error enviando plantilla:', err);
      setActionNotice({ text: err.message || 'Error de conexión con el servidor', type: 'error' });
      setTimeout(() => setActionNotice(null), 5000);
      return false;
    } finally {
      setSendingFlow(false);
    }
  };

  const openTemplateModal = (type: TemplateType = 'reminder_24h') => {
    setSelectedTemplateType(type);
    setTemplateModalOpen(true);
  };

  // Parser para renderizar botones interactivos oficiales dentro de los mensajes
  const renderMessageContent = (text: string, isFromPatient: boolean) => {
    const buttonRegex = /\[([^\]]+)\]/g;
    const hasButtons = buttonRegex.test(text);

    if (!hasButtons) {
      return <p className="whitespace-pre-wrap">{text}</p>;
    }

    const cleanText = text.replace(/\[([^\]]+)\]/g, '').trim();
    const buttons: string[] = [];
    let match;
    const re = /\[([^\]]+)\]/g;
    while ((match = re.exec(text)) !== null) {
      buttons.push(match[1]);
    }

    return (
      <div className="space-y-2">
        <p className="whitespace-pre-wrap">{cleanText}</p>
        {buttons.length > 0 && (
          <div className="pt-2 border-t border-white/20 mt-2 space-y-1">
            <div className="text-[10px] uppercase tracking-wider font-bold opacity-85 flex items-center gap-1">
              <i className="ri-cursor-fill"></i> Botones Interactivos WhatsApp:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {buttons.map((btn, bIdx) => (
                <span
                  key={bIdx}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-2xs ${
                    isFromPatient
                      ? 'bg-slate-100 text-slate-800 border border-slate-300'
                      : 'bg-white/25 backdrop-blur-xs text-white border border-white/35'
                  }`}
                >
                  <i className="ri-checkbox-blank-circle-fill text-[7px] text-emerald-300"></i>
                  {btn}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    );
  };

  // Filtrado de conversaciones
  const filteredConversations = conversations.filter((c) => {
    const matchesSearch =
      c.patient_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.phone.includes(searchQuery);

    if (!matchesSearch) return false;
    if (filterType === 'human') return c.human_takeover;
    if (filterType === 'bot') return !c.human_takeover;
    return true;
  });

  const cannedResponses = [
    {
      title: '📍 Ubicación & Parking',
      text: '📍 Estamos ubicados en el centro de Madrid (Gran Vía). Dispones de parking público a 50 metros. ¿Necesitas indicaciones sobre cómo llegar?',
    },
    {
      title: '⏰ Horarios de Cocina',
      text: '⏰ Nuestro horario de servicio es de Almuerzos de 13:30 a 17:00 y Cenas de 20:30 a 00:30. ¿En qué podemos ayudarte?',
    },
    {
      title: '🍽️ Confirmar Reserva',
      text: '¡Hola! Te escribimos del restaurante para confirmar tu mesa reservada. ¿Nos confirmas que todo sigue en pie para recibiros?',
    },
    {
      title: '🍷 Carta y Alérgenos',
      text: '¡Hola! Disponemos de opciones celíacas, veganas y adaptadas. ¿Algún comensal de tu grupo tiene alguna intolerancia alimentaria?',
    },
    {
      title: '🔄 Modificar Reserva',
      text: '¡Por supuesto! Indícanos el nuevo número de comensales o el horario preferido y ajustamos tu mesa de inmediato.',
    },
  ];

  const formatMessageTime = (isoString?: string) => {
    if (!isoString) return '';
    try {
      const dt = new Date(isoString);
      return dt.toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <div className="h-[calc(100dvh-4.25rem-4.75rem)] lg:h-[calc(100dvh-4.25rem-1.5rem)] -m-3 sm:-m-4 lg:-m-6 flex flex-col bg-[#FBFBFA] overflow-hidden relative border-t border-[#E5E7EB] lg:border-t-0">
      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden w-full h-full">
        {/* ========================================================= */}
        {/* COLUMNA 1: LISTA DE CONVERSACIONES */}
        {/* ========================================================= */}
        <div
          className={`${
            mobileView === 'list' ? 'flex' : 'hidden'
          } md:flex flex-col w-full md:w-80 lg:w-96 bg-white border-r border-[#E5E7EB] flex-shrink-0 h-full`}
        >
          {/* Header de la Bandeja */}
          <div className="p-3 md:p-4 border-b border-[#E5E7EB] space-y-2.5 bg-white flex-shrink-0">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-base font-semibold text-[#18181B] tracking-tight">
                  WhatsApp
                </h1>
                <p className="text-xs text-[#71717A] flex items-center gap-1.5 mt-0.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                  Conexión directa activa
                </p>
              </div>
              <button
                onClick={() => fetchConversations()}
                className="p-1.5 rounded-lg text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F5F7] transition-colors border border-transparent hover:border-[#E5E7EB]"
                title="Actualizar chats"
              >
                <i className={`ri-refresh-line text-base ${loadingConvs ? 'animate-spin' : ''}`}></i>
              </button>
            </div>

            {/* Buscador */}
            <div className="relative">
              <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-[#71717A] text-xs"></i>
              <input
                type="text"
                placeholder="Buscar por comensal o teléfono..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#FBFBFA] border border-[#E5E7EB] rounded-lg text-[#18181B] focus:bg-white focus:outline-none focus:border-[#183B6B] transition-all placeholder:text-[#A1A1AA]"
              />
            </div>

            {/* Filtros */}
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
              <button
                onClick={() => setFilterType('all')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                  filterType === 'all'
                    ? 'bg-[#183B6B] text-white'
                    : 'bg-[#F4F5F7] text-[#52525B] hover:bg-[#E5E7EB]'
                }`}
              >
                Todos ({conversations.length})
              </button>
              <button
                onClick={() => setFilterType('human')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                  filterType === 'human'
                    ? 'bg-[#183B6B] text-white'
                    : 'bg-[#F4F5F7] text-[#52525B] hover:bg-[#E5E7EB]'
                }`}
              >
                Atención manual ({conversations.filter((c) => c.human_takeover).length})
              </button>
              <button
                onClick={() => setFilterType('bot')}
                className={`px-2.5 py-1 rounded-md text-xs font-medium transition-all ${
                  filterType === 'bot'
                    ? 'bg-[#183B6B] text-white'
                    : 'bg-[#F4F5F7] text-[#52525B] hover:bg-[#E5E7EB]'
                }`}
              >
                Bot ({conversations.filter((c) => !c.human_takeover).length})
              </button>
            </div>
          </div>

          {/* Lista scrolleable de chats */}
          <div className="flex-1 overflow-y-auto divide-y divide-[#F4F5F7]">
            {loadingConvs && conversations.length === 0 ? (
              <div className="p-8 text-center text-[#71717A] space-y-2">
                <i className="ri-loader-4-line text-xl animate-spin inline-block text-[#183B6B]"></i>
                <p className="text-xs">Cargando conversaciones...</p>
              </div>
            ) : filteredConversations.length === 0 ? (
              <div className="p-8 text-center text-slate-400 space-y-2">
                <i className="ri-chat-voice-line text-3xl text-slate-300"></i>
                <p className="text-xs font-medium">No se encontraron conversaciones.</p>
              </div>
            ) : (
              filteredConversations.map((conv) => {
                const isSelected = arePhonesEqual(conv.phone, selectedPhone);
                return (
                  <button
                    key={conv.phone}
                    onClick={() => handleSelectConversation(conv.phone)}
                    className={`w-full p-3 text-left flex items-start gap-3 transition-colors cursor-pointer border-l-2 ${
                      isSelected
                        ? 'bg-[#F4F5F7] border-[#183B6B]'
                        : 'border-transparent hover:bg-[#FBFBFA]'
                    }`}
                  >
                    {/* Avatar */}
                    <div className="relative flex-shrink-0 mt-0.5">
                      <div className="w-9 h-9 rounded-full bg-[#E5E7EB] text-[#18181B] font-semibold text-xs flex items-center justify-center">
                        {conv.patient_name.slice(0, 2).toUpperCase()}
                      </div>
                      <span
                        className={`absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 rounded-full border-2 border-white ${
                          conv.human_takeover ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        title={conv.human_takeover ? 'Atención manual' : 'Bot activo'}
                      />
                    </div>

                    {/* Contenido */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-semibold text-[#18181B] truncate">
                          {conv.patient_name}
                        </span>
                        <span className="text-[11px] text-[#A1A1AA] whitespace-nowrap">
                          {formatMessageTime(conv.last_message_at)}
                        </span>
                      </div>

                      <p className="text-xs text-[#52525B] truncate mt-0.5 flex items-center gap-1">
                        {conv.last_sender === 'bot' && (
                          <span className="text-[#183B6B] font-medium">[Bot]</span>
                        )}
                        {conv.last_sender === 'human_agent' && (
                          <span className="text-amber-700 font-medium">[Equipo]</span>
                        )}
                        <span>{conv.last_message}</span>
                      </p>

                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-[11px] text-[#71717A] font-mono">
                          {formatPhoneDisplay(conv.phone)}
                        </span>
                        {conv.next_appointment && (
                          <span className="text-[10px] text-[#183B6B] bg-[#EEF2F9] px-1.5 py-0.2 rounded font-medium truncate">
                            {conv.next_appointment.fecha}
                          </span>
                        )}
                      </div>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* ========================================================= */}
        {/* COLUMNA 2: CHAT ACTIVO Y LÍNEA TEMPORAL */}
        {/* ========================================================= */}
        <div
          className={`${
            mobileView === 'chat' ? 'flex' : 'hidden'
          } md:flex flex-1 flex-col bg-[#FBFBFA] min-w-0 h-full overflow-hidden`}
        >
          {currentConv ? (
            <>
              {/* Header de la conversación activa */}
              <div className="px-4 py-3 bg-white border-b border-[#E5E7EB] flex items-center justify-between gap-2 z-10 flex-shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  {/* Botón Volver exclusivo para móvil */}
                  <button
                    onClick={() => setMobileView('list')}
                    className="md:hidden p-1.5 -ml-1 text-[#71717A] hover:text-[#18181B] rounded-lg hover:bg-[#F4F5F7] flex items-center justify-center cursor-pointer"
                    title="Volver a la lista"
                  >
                    <i className="ri-arrow-left-line text-lg text-[#18181B]"></i>
                  </button>

                  <div className="w-9 h-9 rounded-full bg-[#E5E7EB] text-[#18181B] font-semibold text-xs flex items-center justify-center flex-shrink-0">
                    {currentConv.patient_name.slice(0, 2).toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <h2 className="text-sm font-semibold text-[#18181B] truncate">
                        {currentConv.patient_name}
                      </h2>
                      <span
                        className={`text-[10px] px-1.5 py-0.5 rounded font-medium ${
                          currentConv.human_takeover
                            ? 'bg-amber-50 text-amber-800 border border-amber-200'
                            : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                        }`}
                      >
                        {currentConv.human_takeover ? 'Atención manual' : 'Bot activo'}
                      </span>
                    </div>
                    <p className="text-xs text-[#71717A] font-mono">
                      {formatPhoneDisplay(currentConv.phone)}
                    </p>
                  </div>
                </div>

                {/* Acciones de la cabecera */}
                <div className="flex items-center gap-1.5 flex-shrink-0">
                  <button
                    onClick={handleToggleTakeover}
                    className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all flex items-center gap-1.5 cursor-pointer border ${
                      currentConv.human_takeover
                        ? 'bg-white border-[#E5E7EB] text-[#18181B] hover:bg-[#F4F5F7]'
                        : 'bg-[#183B6B] border-transparent text-white hover:bg-[#122D52]'
                    }`}
                    title={
                      currentConv.human_takeover
                        ? 'Reactivar respuestas automáticas del bot'
                        : 'Pausar bot para responder manualmente'
                    }
                  >
                    {currentConv.human_takeover ? (
                      <>
                        <i className="ri-play-fill text-xs"></i>
                        <span className="hidden sm:inline">Reactivar bot</span>
                      </>
                    ) : (
                      <>
                        <i className="ri-pause-fill text-xs"></i>
                        <span className="hidden sm:inline">Pausar bot</span>
                      </>
                    )}
                  </button>

                  <a
                    href={`tel:${currentConv.phone}`}
                    className="p-1.5 rounded-lg bg-white border border-[#E5E7EB] text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F5F7] transition-colors flex items-center justify-center cursor-pointer"
                    title="Llamar por teléfono"
                  >
                    <i className="ri-phone-line text-sm"></i>
                  </a>

                  <button
                    onClick={() => setShowPatientDrawer(true)}
                    className="p-1.5 rounded-lg bg-white border border-[#E5E7EB] text-[#52525B] hover:text-[#18181B] hover:bg-[#F4F5F7] transition-colors flex items-center justify-center cursor-pointer"
                    title="Ver ficha del comensal"
                  >
                    <i className="ri-user-3-line text-sm"></i>
                  </button>
                </div>
              </div>

              {/* Notificación de Acción / Plantilla */}
              {actionNotice && (
                <div
                  className={`mx-3 md:mx-4 mt-2 px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center justify-between gap-2 shadow-xs transition-all animate-in fade-in ${
                    actionNotice.type === 'success'
                      ? 'bg-emerald-600 text-white'
                      : 'bg-rose-600 text-white'
                  }`}
                >
                  <div className="flex items-center gap-1.5">
                    <i
                      className={
                        actionNotice.type === 'success'
                          ? 'ri-checkbox-circle-fill text-sm'
                          : 'ri-error-warning-fill text-sm'
                      }
                    ></i>
                    <span>{actionNotice.text}</span>
                  </div>
                  <button
                    onClick={() => setActionNotice(null)}
                    className="opacity-70 hover:opacity-100 cursor-pointer"
                  >
                    <i className="ri-close-line"></i>
                  </button>
                </div>
              )}

              {/* Mensajes Timeline */}
              <div className="flex-1 overflow-y-auto p-4 md:p-6 space-y-3 bg-[#FBFBFA]">
                <div className="flex justify-center my-1">
                  <span className="text-[11px] font-medium text-[#71717A] bg-white px-3 py-1 rounded-md border border-[#E5E7EB]">
                    Canal oficial cifrado de WhatsApp
                  </span>
                </div>

                {loadingMessages && messages.length === 0 ? (
                  <div className="text-center py-12 text-[#71717A] space-y-2">
                    <i className="ri-loader-4-line text-xl animate-spin inline-block text-[#183B6B]"></i>
                    <p className="text-xs">Cargando conversación...</p>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-12 text-[#71717A] space-y-2 bg-white rounded-xl max-w-sm mx-auto p-6 border border-[#E5E7EB]">
                    <i className="ri-chat-1-line text-2xl text-[#A1A1AA]"></i>
                    <p className="text-sm font-medium text-[#18181B]">
                      Conversación con {currentConv.patient_name}
                    </p>
                    <p className="text-xs text-[#71717A]">
                      Escribe un mensaje o envía una plantilla para iniciar la comunicación.
                    </p>
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isFromPatient = msg.sender === 'patient';
                    const isHumanAgent = msg.sender === 'human_agent';

                    return (
                      <div
                        key={msg.id}
                        className={`flex flex-col ${
                          isFromPatient ? 'items-start' : 'items-end'
                        }`}
                      >
                        <div
                          className={`max-w-[85%] sm:max-w-[70%] rounded-xl px-4 py-2.5 text-sm leading-relaxed ${
                            isFromPatient
                              ? 'bg-white text-[#18181B] rounded-tl-xs border border-[#E5E7EB]'
                              : isHumanAgent
                              ? 'bg-[#183B6B] text-white rounded-tr-xs'
                              : 'bg-[#F4F5F7] text-[#18181B] rounded-tr-xs border border-[#E5E7EB]'
                          }`}
                        >
                          {/* Badge de Remitente */}
                          {!isFromPatient && (
                            <div className="flex items-center justify-between gap-2 text-[10px] font-semibold uppercase tracking-wider mb-1 opacity-80">
                              <div className="flex items-center gap-1">
                                {isHumanAgent ? (
                                  <>
                                    <i className="ri-user-line"></i> Equipo de sala
                                  </>
                                ) : (
                                  <>
                                    <i className="ri-robot-line"></i> Asistente virtual
                                  </>
                                )}
                              </div>
                              {msg.metadata?.templateName && (
                                <span className="font-mono text-[9px] opacity-75">
                                  {msg.metadata.templateName}
                                </span>
                              )}
                            </div>
                          )}

                          {renderMessageContent(msg.text, isFromPatient)}

                          <div
                            className={`flex items-center justify-end gap-1 text-[11px] mt-1.5 ${
                              isFromPatient
                                ? 'text-[#A1A1AA]'
                                : isHumanAgent
                                ? 'text-white/70'
                                : 'text-[#71717A]'
                            }`}
                          >
                            <span>{formatMessageTime(msg.created_at)}</span>
                            {!isFromPatient && (
                              <i className="ri-check-double-line text-xs"></i>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Barra de Plantillas Oficiales */}
              <div className="px-4 py-2 bg-white border-t border-[#E5E7EB] flex items-center gap-2 overflow-x-auto scrollbar-none flex-shrink-0">
                <button
                  type="button"
                  onClick={() => openTemplateModal('reminder_24h')}
                  className="px-3 py-1.5 rounded-lg text-xs font-medium bg-[#183B6B] hover:bg-[#122D52] text-white whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 flex-shrink-0"
                  title="Abrir catálogo completo de plantillas oficiales"
                >
                  <i className="ri-mail-send-line text-xs"></i>
                  <span>Plantillas oficiales</span>
                </button>

                <div className="h-4 w-px bg-[#E5E7EB] mx-0.5 flex-shrink-0"></div>

                {/* Acciones rápidas con estilo sobrio */}
                <button
                  type="button"
                  onClick={() => openTemplateModal('reminder_24h')}
                  disabled={sendingFlow}
                  className="px-2.5 py-1 rounded-md text-xs font-medium bg-[#F4F5F7] hover:bg-[#E5E7EB] text-[#374151] border border-[#E5E7EB] whitespace-nowrap transition-all flex items-center gap-1 flex-shrink-0"
                >
                  <span>Reconfirmación 3h</span>
                </button>

                <button
                  type="button"
                  onClick={() => openTemplateModal('confirmation')}
                  disabled={sendingFlow}
                  className="px-2.5 py-1 rounded-md text-xs font-medium bg-[#F4F5F7] hover:bg-[#E5E7EB] text-[#374151] border border-[#E5E7EB] whitespace-nowrap transition-all flex items-center gap-1 flex-shrink-0"
                >
                  <span>Confirmación mesa</span>
                </button>

                <button
                  type="button"
                  onClick={() => openTemplateModal('cancellation')}
                  disabled={sendingFlow}
                  className="px-2.5 py-1 rounded-md text-xs font-medium bg-[#F4F5F7] hover:bg-[#E5E7EB] text-[#374151] border border-[#E5E7EB] whitespace-nowrap transition-all flex items-center gap-1 flex-shrink-0"
                >
                  <span>Cancelar</span>
                </button>

                <button
                  type="button"
                  onClick={() => openTemplateModal('slot_recovery')}
                  disabled={sendingFlow}
                  className="px-2.5 py-1 rounded-md text-xs font-medium bg-[#F4F5F7] hover:bg-[#E5E7EB] text-[#374151] border border-[#E5E7EB] whitespace-nowrap transition-all flex items-center gap-1 flex-shrink-0"
                >
                  <span>Mesa liberada</span>
                </button>

                <div className="h-4 w-px bg-[#E5E7EB] mx-1 flex-shrink-0 hidden sm:block"></div>

                <span className="text-xs text-[#71717A] flex-shrink-0 hidden sm:inline">
                  Respuestas rápidas:
                </span>
                {cannedResponses.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setInputText(item.text)}
                    className="px-2 py-1 rounded-md text-xs text-[#52525B] bg-white hover:bg-[#F4F5F7] border border-[#E5E7EB] whitespace-nowrap transition-all flex-shrink-0"
                  >
                    {item.title}
                  </button>
                ))}
              </div>

              {/* Message Composer */}
              <div className="p-3 bg-white border-t border-[#E5E7EB] flex-shrink-0">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="flex items-center gap-2"
                >
                  <div className="flex-1 bg-[#FBFBFA] border border-[#E5E7EB] rounded-lg px-3 py-1.5 focus-within:bg-white focus-within:border-[#183B6B] transition-all flex items-center">
                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder={`Escribir a ${currentConv.patient_name}...`}
                      className="w-full bg-transparent text-sm text-[#18181B] focus:outline-none placeholder:text-[#A1A1AA] py-1"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!inputText.trim() || sending}
                    className="h-9 px-4 rounded-lg bg-[#183B6B] hover:bg-[#122D52] disabled:opacity-40 text-white text-xs font-medium flex items-center gap-1.5 transition-all flex-shrink-0 cursor-pointer"
                    title="Enviar mensaje"
                  >
                    {sending ? (
                      <i className="ri-loader-4-line text-sm animate-spin"></i>
                    ) : (
                      <>
                        <span>Enviar</span>
                        <i className="ri-send-plane-2-line text-xs"></i>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-[#71717A] space-y-3">
              <div className="w-12 h-12 rounded-full bg-white border border-[#E5E7EB] flex items-center justify-center text-[#183B6B] text-xl">
                <i className="ri-chat-3-line"></i>
              </div>
              <h3 className="text-base font-semibold text-[#18181B]">Bandeja de WhatsApp</h3>
              <p className="text-xs text-[#71717A] max-w-sm">
                Selecciona una conversación del listado lateral para ver el historial y responder directamente al comensal.
              </p>
            </div>
          )}
        </div>

        {/* ========================================================= */}
        {/* COLUMNA 3: FICHA DEL PACIENTE (DRAWER OVERLAY MODAL) */}
        {/* Slide-over flotante que no comprime la ventana del chat */}
        {/* ========================================================= */}
        {showPatientDrawer && currentConv && (
          <div className="fixed inset-0 z-50 flex justify-end">
            {/* Backdrop */}
            <div
              className="fixed inset-0 bg-black/40 backdrop-blur-2xs transition-opacity"
              onClick={() => setShowPatientDrawer(false)}
            />

            {/* Panel lateral */}
            <div className="relative w-full max-w-sm bg-white h-full shadow-2xl flex flex-col z-10 animate-in slide-in-from-right duration-200">
              <div className="p-4 border-b border-[#E5E7EB] flex items-center justify-between bg-white flex-shrink-0">
                <span className="text-xs font-semibold text-[#18181B] uppercase tracking-wider flex items-center gap-2">
                  <i className="ri-user-3-line text-[#183B6B]"></i>
                  Ficha del comensal
                </span>
                <button
                  onClick={() => setShowPatientDrawer(false)}
                  className="p-1 rounded-md text-[#71717A] hover:text-[#18181B] hover:bg-[#F4F5F7]"
                >
                  <i className="ri-close-line text-lg"></i>
                </button>
              </div>

              <div className="p-5 space-y-5 overflow-y-auto flex-1">
                {/* Perfil */}
                <div className="text-center space-y-2">
                  <div className="w-14 h-14 rounded-full bg-[#E5E7EB] text-[#18181B] font-semibold text-lg flex items-center justify-center mx-auto">
                    {currentConv.patient_name.slice(0, 2).toUpperCase()}
                  </div>
                  <h3 className="text-base font-semibold text-[#18181B]">{currentConv.patient_name}</h3>
                  <p className="text-xs text-[#71717A] font-mono">
                    {formatPhoneDisplay(currentConv.phone)}
                  </p>
                </div>

                {/* Acciones directas */}
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={`tel:${currentConv.phone}`}
                    className="px-3 py-2 rounded-lg bg-white border border-[#E5E7EB] hover:bg-[#F4F5F7] text-[#18181B] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <i className="ri-phone-line text-[#183B6B]"></i>
                    <span>Llamar</span>
                  </a>
                  <a
                    href={`https://wa.me/${currentConv.phone.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2 rounded-lg bg-white border border-[#E5E7EB] hover:bg-[#F4F5F7] text-[#18181B] text-xs font-medium flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <i className="ri-whatsapp-line text-emerald-600"></i>
                    <span>WhatsApp</span>
                  </a>
                </div>

                {/* Reserva de Mesa Activa */}
                <div className="p-4 rounded-xl bg-[#FBFBFA] border border-[#E5E7EB] space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#52525B] uppercase tracking-wider flex items-center gap-1.5">
                      <i className="ri-restaurant-line text-[#183B6B]"></i> Reserva en sala
                    </span>
                    {currentConv.next_appointment && (
                      <span className="text-[10px] font-medium px-2 py-0.5 rounded bg-emerald-50 text-emerald-800 border border-emerald-200">
                        {currentConv.next_appointment.estado}
                      </span>
                    )}
                  </div>

                  {currentConv.next_appointment ? (
                    <div className="space-y-1.5 text-xs text-[#52525B]">
                      <p className="font-semibold text-[#18181B]">
                        {currentConv.next_appointment.motivo}
                      </p>
                      <p>
                        Fecha: {currentConv.next_appointment.fecha} a las {currentConv.next_appointment.hora}h
                      </p>
                      <p>
                        Sala Principal · Restaurante Piloto
                      </p>
                      <div className="pt-2">
                        <button
                          onClick={() => {
                            setShowPatientDrawer(false);
                            navigate('/admin/sala');
                          }}
                          className="w-full py-2 px-3 rounded-lg bg-white border border-[#E5E7EB] text-[#18181B] font-medium text-xs hover:bg-[#F4F5F7] transition-colors cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <i className="ri-layout-grid-line text-[#183B6B]"></i>
                          <span>Ver en plano de sala</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-3 text-[#71717A] space-y-2">
                      <p className="text-xs">Sin reserva activa en este turno.</p>
                      <button
                        onClick={() => {
                          setShowPatientDrawer(false);
                          navigate('/admin/sala');
                        }}
                        className="text-xs font-medium text-[#183B6B] hover:underline"
                      >
                        + Asignar mesa en plano
                      </button>
                    </div>
                  )}
                </div>

                {/* Control de Automatizaciones */}
                <div className="p-4 rounded-xl bg-white border border-[#E5E7EB] space-y-2 text-xs">
                  <span className="text-[11px] font-semibold text-[#71717A] uppercase tracking-wider flex items-center gap-1">
                    <i className="ri-flashlight-line text-[#183B6B]"></i> Notificaciones activas
                  </span>
                  <div className="flex items-center justify-between text-[#52525B]">
                    <span>Reconfirmación previa (3h)</span>
                    <span className="text-emerald-700 font-medium">Activa</span>
                  </div>
                  <div className="flex items-center justify-between text-[#52525B]">
                    <span>Gestión de cancelaciones</span>
                    <span className="text-emerald-700 font-medium">Activa</span>
                  </div>
                  <div className="flex items-center justify-between text-[#52525B]">
                    <span>Recordatorio de llegada</span>
                    <span className="text-emerald-700 font-medium">Activa</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Modal de Lanzador de Plantillas y Flows de Meta */}
        {currentConv && (
          <TemplateModal
            isOpen={templateModalOpen}
            onClose={() => setTemplateModalOpen(false)}
            initialType={selectedTemplateType}
            patientPhone={currentConv.phone}
            patientName={currentConv.patient_name}
            nextAppointment={currentConv.next_appointment}
            onSend={handleSendTemplate}
            sending={sendingFlow}
          />
        )}
      </div>
    </div>
  );
}
