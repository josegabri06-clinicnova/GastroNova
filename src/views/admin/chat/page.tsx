import { useState, useEffect, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { arePhonesEqual, formatPhoneDisplay } from '@/lib/chat-store';
import TemplateModal, { TemplateType } from './components/TemplateModal';
import { useCurrentUser } from '@/hooks/useCurrentUser';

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
      const res = await fetch('/api/chat/conversations');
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
      const res = await fetch(`/api/chat/messages?phone=${encodeURIComponent(phone)}`);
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
      const res = await fetch('/api/chat/send', {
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
      const res = await fetch('/api/chat/takeover', {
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
      const res = await fetch('/api/chat/send-flow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: selectedPhone,
          type,
          clinicId: currentUser?.id_clinica || 1,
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
      text: '📍 Estamos ubicados en la clínica central. Dispones de parking público a 50 metros. ¿Necesitas indicaciones sobre cómo llegar?',
    },
    {
      title: '⏰ Horario Consulta',
      text: '⏰ Nuestro horario de atención es de Lunes a Viernes de 09:00 a 14:00 y de 16:00 a 20:30. ¿En qué podemos ayudarte?',
    },
    {
      title: '📅 Confirmar Asistencia',
      text: '¡Hola! Te escribimos de la clínica para confirmar tu asistencia a la cita programada. ¿Nos confirmas que vendrás?',
    },
    {
      title: '👋 Saludo Inicial',
      text: '¡Hola! Gracias por escribirnos a la clínica. ¿Cómo podemos ayudarte hoy?',
    },
    {
      title: '🔄 Modificar Horario',
      text: 'Claro que sí, indícanos qué día y franja horaria te vendría mejor y buscamos el hueco más próximo.',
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
    <div className="h-[calc(100dvh-4.25rem-4.75rem)] lg:h-[calc(100dvh-4.25rem-1.5rem)] -m-3 sm:-m-4 lg:-m-6 flex flex-col bg-slate-50 overflow-hidden relative border-t border-slate-200 lg:border-t-0">
      {/* Main Container */}
      <div className="flex-1 flex overflow-hidden w-full h-full">
        {/* ========================================================= */}
        {/* COLUMNA 1: LISTA DE CONVERSACIONES */}
        {/* Móvil: Visible sólo cuando mobileView === 'list' */}
        {/* Desktop: Ancho fijo con scroll independiente */}
        {/* ========================================================= */}
        <div
          className={`${
            mobileView === 'list' ? 'flex' : 'hidden'
          } md:flex flex-col w-full md:w-80 lg:w-96 bg-white border-r border-slate-200 flex-shrink-0 h-full`}
        >
          {/* Header de la Bandeja */}
          <div className="p-3 md:p-4 border-b border-slate-100 space-y-2.5 bg-white flex-shrink-0">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 md:w-9 md:h-9 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold shadow-2xs">
                  <i className="ri-whatsapp-fill text-lg md:text-xl"></i>
                </div>
                <div>
                  <h1 className="text-sm md:text-base font-bold text-slate-900 leading-tight">
                    Chat WhatsApp
                  </h1>
                  <span className="text-[10px] md:text-[11px] text-emerald-600 font-semibold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
                    Recepción en Vivo
                  </span>
                </div>
              </div>
              <button
                onClick={() => fetchConversations()}
                className="p-1.5 md:p-2 rounded-xl text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
                title="Actualizar chats"
              >
                <i className={`ri-refresh-line text-base md:text-lg ${loadingConvs ? 'animate-spin' : ''}`}></i>
              </button>
            </div>

            {/* Buscador */}
            <div className="relative">
              <i className="ri-search-line absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 text-xs"></i>
              <input
                type="text"
                placeholder="Buscar paciente o teléfono..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-1.5 md:py-2 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 transition-all placeholder:text-slate-400"
              />
            </div>

            {/* Píldoras de Filtro */}
            <div className="flex gap-1.5 overflow-x-auto pb-0.5 scrollbar-none">
              <button
                onClick={() => setFilterType('all')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all ${
                  filterType === 'all'
                    ? 'bg-slate-900 text-white shadow-2xs'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                Todos ({conversations.length})
              </button>
              <button
                onClick={() => setFilterType('human')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all ${
                  filterType === 'human'
                    ? 'bg-amber-600 text-white shadow-2xs'
                    : 'bg-amber-50 text-amber-700 hover:bg-amber-100'
                }`}
              >
                👤 Humano ({conversations.filter((c) => c.human_takeover).length})
              </button>
              <button
                onClick={() => setFilterType('bot')}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold whitespace-nowrap transition-all ${
                  filterType === 'bot'
                    ? 'bg-emerald-600 text-white shadow-2xs'
                    : 'bg-emerald-50 text-emerald-700 hover:bg-emerald-100'
                }`}
              >
                🤖 Bot ({conversations.filter((c) => !c.human_takeover).length})
              </button>
            </div>
          </div>

          {/* Lista scrolleable de chats */}
          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loadingConvs && conversations.length === 0 ? (
              <div className="p-8 text-center text-slate-400 space-y-2">
                <i className="ri-loader-4-line text-2xl animate-spin inline-block text-emerald-500"></i>
                <p className="text-xs">Cargando pacientes de la clínica...</p>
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
                    className={`w-full p-3 md:p-3.5 text-left flex items-start gap-3 transition-colors cursor-pointer ${
                      isSelected
                        ? 'bg-emerald-50/70 border-l-4 border-emerald-500'
                        : 'hover:bg-slate-50'
                    }`}
                  >
                    {/* Avatar */}
                    <div className="relative flex-shrink-0 mt-0.5">
                      <div className="w-10 h-10 md:w-11 md:h-11 rounded-full bg-gradient-to-tr from-slate-200 to-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs md:text-sm shadow-xs">
                        {conv.patient_name.slice(0, 2).toUpperCase()}
                      </div>
                      {conv.human_takeover ? (
                        <span
                          className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 md:w-4 md:h-4 rounded-full bg-amber-500 text-white flex items-center justify-center text-[9px] border-2 border-white shadow-xs"
                          title="Control Humano Activo"
                        >
                          <i className="ri-user-fill"></i>
                        </span>
                      ) : (
                        <span
                          className="absolute -bottom-0.5 -right-0.5 w-3.5 h-3.5 md:w-4 md:h-4 rounded-full bg-emerald-500 text-white flex items-center justify-center text-[9px] border-2 border-white shadow-xs"
                          title="Bot IA respondiendo"
                        >
                          <i className="ri-robot-fill"></i>
                        </span>
                      )}
                    </div>

                    {/* Contenido */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="text-xs font-bold text-slate-900 truncate">
                          {conv.patient_name}
                        </span>
                        <span className="text-[10px] text-slate-400 whitespace-nowrap">
                          {formatMessageTime(conv.last_message_at)}
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-500 truncate mt-0.5 flex items-center gap-1">
                        {conv.last_sender === 'bot' && (
                          <span className="text-emerald-700 font-semibold">[Bot]</span>
                        )}
                        {conv.last_sender === 'human_agent' && (
                          <span className="text-amber-700 font-semibold">[Tú]</span>
                        )}
                        <span>{conv.last_message}</span>
                      </p>

                      <div className="mt-1 flex items-center gap-2">
                        <span className="text-[10px] text-slate-400 font-mono">
                          {formatPhoneDisplay(conv.phone)}
                        </span>
                        {conv.next_appointment && (
                          <span className="text-[10px] text-emerald-700 bg-emerald-50 px-1.5 py-0.2 rounded-md font-semibold truncate border border-emerald-200/50">
                            📅 {conv.next_appointment.fecha}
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
        {/* Móvil: Visible cuando mobileView === 'chat' */}
        {/* Desktop: Siempre visible en flex-1 */}
        {/* ========================================================= */}
        <div
          className={`${
            mobileView === 'chat' ? 'flex' : 'hidden'
          } md:flex flex-1 flex-col bg-[#F0F2F5] min-w-0 h-full overflow-hidden`}
        >
          {currentConv ? (
            <>
              {/* Header de la conversación activa */}
              <div className="px-3 md:px-5 py-2.5 md:py-3 bg-white border-b border-slate-200 flex items-center justify-between gap-2 shadow-xs z-10 flex-shrink-0">
                <div className="flex items-center gap-2 md:gap-2.5 min-w-0">
                  {/* Botón Volver exclusivo para móvil */}
                  <button
                    onClick={() => setMobileView('list')}
                    className="md:hidden p-1.5 -ml-1 text-slate-600 hover:text-slate-900 rounded-lg hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                    title="Volver a la lista de pacientes"
                  >
                    <i className="ri-arrow-left-line text-xl text-slate-700"></i>
                  </button>

                  <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-gradient-to-tr from-slate-200 to-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-700 text-xs md:text-sm flex-shrink-0">
                    {currentConv.patient_name.slice(0, 2).toUpperCase()}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <h2 className="text-xs md:text-sm font-bold text-slate-900 truncate">
                        {currentConv.patient_name}
                      </h2>
                    </div>
                    <div className="flex items-center gap-1.5 text-[10px] md:text-[11px] text-slate-500 font-mono">
                      <span>{formatPhoneDisplay(currentConv.phone)}</span>
                      {currentConv.human_takeover ? (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-md text-[9px] font-bold bg-amber-100 text-amber-800">
                          Humano
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-0.5 px-1.5 py-0.2 rounded-md text-[9px] font-bold bg-emerald-100 text-emerald-800">
                          Bot Activo
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                {/* Acciones de la cabecera */}
                <div className="flex items-center gap-1 md:gap-2 flex-shrink-0">
                  <button
                    onClick={handleToggleTakeover}
                    className={`px-2 md:px-3 py-1.5 rounded-xl text-xs font-bold transition-all shadow-xs flex items-center gap-1 cursor-pointer ${
                      currentConv.human_takeover
                        ? 'bg-emerald-600 hover:bg-emerald-700 text-white'
                        : 'bg-amber-500 hover:bg-amber-600 text-white'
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
                        <span className="hidden sm:inline">Reactivar Bot</span>
                      </>
                    ) : (
                      <>
                        <i className="ri-pause-fill text-xs"></i>
                        <span className="hidden sm:inline">Pausar Bot</span>
                      </>
                    )}
                  </button>

                  <a
                    href={`tel:${currentConv.phone}`}
                    className="p-1.5 md:p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors flex items-center justify-center cursor-pointer"
                    title="Llamar al paciente"
                  >
                    <i className="ri-phone-line text-sm md:text-base text-slate-600"></i>
                  </a>

                  <button
                    onClick={() => setShowPatientDrawer(true)}
                    className="p-1.5 md:p-2 rounded-xl bg-slate-100 text-slate-700 hover:bg-slate-200 transition-colors flex items-center justify-center cursor-pointer"
                    title="Ver ficha del paciente"
                  >
                    <i className="ri-information-line text-sm md:text-base text-slate-600"></i>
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
              <div
                className="flex-1 overflow-y-auto p-3 md:p-5 space-y-2.5 md:space-y-3"
                style={{
                  backgroundImage:
                    'radial-gradient(rgba(0, 0, 0, 0.04) 1px, transparent 0)',
                  backgroundSize: '24px 24px',
                }}
              >
                <div className="flex justify-center my-1">
                  <span className="text-[10px] md:text-[11px] font-medium text-slate-500 bg-white/80 backdrop-blur-xs px-2.5 py-0.5 rounded-full border border-slate-200/60 shadow-2xs">
                    🔒 Mensajería cifrada oficial vía WhatsApp Cloud API
                  </span>
                </div>

                {loadingMessages && messages.length === 0 ? (
                  <div className="text-center py-10 text-slate-400 space-y-2">
                    <i className="ri-loader-4-line text-2xl animate-spin inline-block text-emerald-500"></i>
                    <p className="text-xs">Cargando mensajes del paciente...</p>
                  </div>
                ) : messages.length === 0 ? (
                  <div className="text-center py-10 text-slate-400 space-y-2 bg-white/70 backdrop-blur-xs rounded-2xl max-w-sm mx-auto p-5 border border-slate-200/50">
                    <i className="ri-chat-smile-2-line text-3xl text-slate-300"></i>
                    <p className="text-xs font-semibold text-slate-700">
                      Conversación con {currentConv.patient_name}
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Escribe abajo para comunicarte directamente por WhatsApp.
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
                          className={`max-w-[90%] sm:max-w-[75%] rounded-2xl px-3 py-2 md:px-3.5 md:py-2.5 shadow-xs text-xs md:text-sm leading-relaxed ${
                            isFromPatient
                              ? 'bg-white text-slate-900 rounded-tl-xs border border-slate-200/80'
                              : isHumanAgent
                              ? 'bg-amber-500 text-white rounded-tr-xs font-medium'
                              : 'bg-emerald-600 text-white rounded-tr-xs font-medium'
                          }`}
                        >
                          {/* Badge de Remitente */}
                          {!isFromPatient && (
                            <div className="flex items-center justify-between gap-2 text-[9px] font-bold uppercase tracking-wider mb-1 opacity-90">
                              <div className="flex items-center gap-1">
                                {isHumanAgent ? (
                                  <>
                                    <i className="ri-user-star-fill"></i> Recepción (Tú)
                                  </>
                                ) : (
                                  <>
                                    <i className="ri-robot-fill"></i> ClinicNova Bot
                                  </>
                                )}
                              </div>
                              {msg.metadata?.templateName && (
                                <span className="bg-white/20 px-1.5 py-0.5 rounded text-[8px] font-mono tracking-normal">
                                  {msg.metadata.templateName}
                                </span>
                              )}
                            </div>
                          )}

                          {renderMessageContent(msg.text, isFromPatient)}

                          <div
                            className={`flex items-center justify-end gap-1 text-[9px] md:text-[10px] mt-1.5 ${
                              isFromPatient ? 'text-slate-400' : 'text-white/80'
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

              {/* Barra de Plantillas y Flows de Meta WhatsApp */}
              <div className="px-2.5 md:px-4 py-1.5 md:py-2 bg-white/95 border-t border-slate-200/80 flex items-center gap-1.5 overflow-x-auto scrollbar-none flex-shrink-0">
                {/* Botón principal: Catálogo completo */}
                <button
                  type="button"
                  onClick={() => openTemplateModal('reminder_24h')}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-slate-900 hover:bg-slate-800 text-white whitespace-nowrap transition-all cursor-pointer shadow-2xs flex items-center gap-1.5 flex-shrink-0"
                  title="Abrir catálogo completo de plantillas y flows homologados por Meta"
                >
                  <i className="ri-flashlight-fill text-amber-400 text-xs"></i>
                  <span>⚡ Plantillas & Flows (8)</span>
                </button>

                <div className="h-4 w-px bg-slate-200 mx-0.5 flex-shrink-0"></div>

                {/* 1. Recordatorio 24h con Botones */}
                <button
                  type="button"
                  onClick={() => openTemplateModal('reminder_24h')}
                  disabled={sendingFlow}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white whitespace-nowrap transition-all cursor-pointer shadow-2xs flex items-center gap-1 flex-shrink-0"
                  title="Enviar plantilla oficial recordatorio 24h con botones de confirmación y cambio"
                >
                  <i className="ri-alarm-warning-fill text-xs text-amber-100"></i>
                  <span>⏰ Recordatorio 24h</span>
                </button>

                {/* 2. Flow Coger Cita */}
                <button
                  type="button"
                  onClick={() => openTemplateModal('booking')}
                  disabled={sendingFlow}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white whitespace-nowrap transition-all cursor-pointer shadow-2xs flex items-center gap-1 flex-shrink-0"
                  title="Enviar formulario oficial de reserva interactiva de cita"
                >
                  <i className="ri-calendar-check-fill text-xs text-emerald-200"></i>
                  <span>🚀 Flow Cita</span>
                </button>

                {/* 3. Confirmación de Cita */}
                <button
                  type="button"
                  onClick={() => openTemplateModal('confirmation')}
                  disabled={sendingFlow}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-teal-600 hover:bg-teal-700 disabled:opacity-50 text-white whitespace-nowrap transition-all cursor-pointer shadow-2xs flex items-center gap-1 flex-shrink-0"
                  title="Enviar confirmación oficial de cita con fecha y hora"
                >
                  <i className="ri-checkbox-circle-fill text-xs text-teal-200"></i>
                  <span>✅ Confirmación</span>
                </button>

                {/* 4. Cancelación con Reagendado Flow */}
                <button
                  type="button"
                  onClick={() => openTemplateModal('cancellation')}
                  disabled={sendingFlow}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white whitespace-nowrap transition-all cursor-pointer shadow-2xs flex items-center gap-1 flex-shrink-0"
                  title="Enviar notificación de cancelación oficial con botón directo para reagendar cita"
                >
                  <i className="ri-close-circle-fill text-xs text-rose-200"></i>
                  <span>❌ Cancelar</span>
                </button>

                {/* 5. Modificar Cita */}
                <button
                  type="button"
                  onClick={() => openTemplateModal('modification')}
                  disabled={sendingFlow}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-sky-600 hover:bg-sky-700 disabled:opacity-50 text-white whitespace-nowrap transition-all cursor-pointer shadow-2xs flex items-center gap-1 flex-shrink-0"
                  title="Enviar notificación de cambio de cita con botón interactivo de gestión"
                >
                  <i className="ri-repeat-line text-xs text-sky-200"></i>
                  <span>🔄 Modificar</span>
                </button>

                {/* 6. Hueco Disponible / Adelanto */}
                <button
                  type="button"
                  onClick={() => openTemplateModal('slot_recovery')}
                  disabled={sendingFlow}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-purple-600 hover:bg-purple-700 disabled:opacity-50 text-white whitespace-nowrap transition-all cursor-pointer shadow-2xs flex items-center gap-1 flex-shrink-0"
                  title="Ofrecer adelanto de cita prioritario a paciente por hueco liberado"
                >
                  <i className="ri-flashlight-line text-xs text-purple-200"></i>
                  <span>⚡ Adelanto Hueco</span>
                </button>

                {/* 7. Reseña Google */}
                <button
                  type="button"
                  onClick={() => openTemplateModal('review')}
                  disabled={sendingFlow}
                  className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white whitespace-nowrap transition-all cursor-pointer shadow-2xs flex items-center gap-1 flex-shrink-0"
                  title="Pedir reseña de Google Maps post-visita"
                >
                  <i className="ri-star-fill text-xs text-amber-200"></i>
                  <span>⭐ Reseña</span>
                </button>

                <div className="h-4 w-px bg-slate-200 mx-1 flex-shrink-0 hidden sm:block"></div>

                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider flex-shrink-0 hidden sm:inline">
                  <i className="ri-chat-quote-line text-slate-400 mr-1"></i>Textos:
                </span>
                {cannedResponses.map((item, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => setInputText(item.text)}
                    className="px-2 py-1 rounded-lg text-[11px] font-medium bg-slate-100 hover:bg-emerald-50 hover:text-emerald-700 hover:border-emerald-200 border border-slate-200 text-slate-700 whitespace-nowrap transition-all cursor-pointer shadow-2xs flex-shrink-0"
                  >
                    {item.title}
                  </button>
                ))}
              </div>

              {/* Message Composer (Optimizada para pantalla móvil) */}
              <div className="p-2 md:p-3 bg-white border-t border-slate-200 flex-shrink-0">
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    handleSendMessage();
                  }}
                  className="flex items-center gap-2"
                >
                  <div className="flex-1 bg-slate-50 border border-slate-200 rounded-2xl px-3 py-1.5 focus-within:bg-white focus-within:border-emerald-500 focus-within:ring-2 focus-within:ring-emerald-500/20 transition-all flex items-center">
                    <input
                      type="text"
                      value={inputText}
                      onChange={(e) => setInputText(e.target.value)}
                      placeholder={`Escribe a ${currentConv.patient_name}...`}
                      className="w-full bg-transparent text-xs md:text-sm text-slate-900 focus:outline-none placeholder:text-slate-400 py-1"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={!inputText.trim() || sending}
                    className="h-10 w-10 md:h-11 md:w-11 rounded-2xl bg-emerald-600 hover:bg-emerald-700 disabled:opacity-50 text-white flex items-center justify-center transition-all shadow-md flex-shrink-0 cursor-pointer"
                    title="Enviar mensaje de WhatsApp"
                  >
                    {sending ? (
                      <i className="ri-loader-4-line text-base animate-spin"></i>
                    ) : (
                      <i className="ri-send-plane-2-fill text-base"></i>
                    )}
                  </button>
                </form>
              </div>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400 space-y-3">
              <div className="w-16 h-16 rounded-full bg-white shadow-xs border border-slate-200 flex items-center justify-center text-emerald-600 text-3xl">
                <i className="ri-whatsapp-line"></i>
              </div>
              <h3 className="text-base font-bold text-slate-800">Bandeja de Entrada WhatsApp</h3>
              <p className="text-xs text-slate-400 max-w-sm">
                Selecciona una conversación del listado para ver el historial y responder en directo.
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
              <div className="p-4 border-b border-slate-100 flex items-center justify-between bg-slate-50 flex-shrink-0">
                <span className="text-xs font-bold text-slate-900 uppercase tracking-wider flex items-center gap-2">
                  <i className="ri-user-heart-line text-emerald-600 text-base"></i>
                  Ficha del Paciente
                </span>
                <button
                  onClick={() => setShowPatientDrawer(false)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-700"
                >
                  <i className="ri-close-line text-xl"></i>
                </button>
              </div>

              <div className="p-5 space-y-5 overflow-y-auto flex-1">
                {/* Perfil */}
                <div className="text-center space-y-2">
                  <div className="w-16 h-16 rounded-full bg-gradient-to-tr from-emerald-600 to-teal-500 text-white font-bold text-xl flex items-center justify-center mx-auto shadow-md">
                    {currentConv.patient_name.slice(0, 2).toUpperCase()}
                  </div>
                  <h3 className="text-base font-bold text-slate-900">{currentConv.patient_name}</h3>
                  <p className="text-xs text-slate-500 font-mono">
                    {formatPhoneDisplay(currentConv.phone)}
                  </p>
                </div>

                {/* Acciones directas */}
                <div className="grid grid-cols-2 gap-2">
                  <a
                    href={`tel:${currentConv.phone}`}
                    className="px-3 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <i className="ri-phone-line text-emerald-600 text-base"></i>
                    <span>Llamar</span>
                  </a>
                  <a
                    href={`https://wa.me/${currentConv.phone.replace(/\D/g, '')}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
                  >
                    <i className="ri-whatsapp-line text-emerald-600 text-base"></i>
                    <span>WhatsApp Web</span>
                  </a>
                </div>

                {/* Próxima Cita */}
                <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-50 to-slate-100/60 border border-slate-200 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                      <i className="ri-calendar-check-line text-emerald-600"></i> Próxima Cita
                    </span>
                    {currentConv.next_appointment && (
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800">
                        {currentConv.next_appointment.estado}
                      </span>
                    )}
                  </div>

                  {currentConv.next_appointment ? (
                    <div className="space-y-1.5 text-xs">
                      <p className="font-bold text-slate-900">
                        {currentConv.next_appointment.motivo}
                      </p>
                      <p className="text-slate-600">
                        📅 {currentConv.next_appointment.fecha} a las {currentConv.next_appointment.hora}h
                      </p>
                      <p className="text-slate-500">
                        👨‍⚕️ {currentConv.next_appointment.doctor}
                      </p>
                      <div className="pt-2">
                        <button
                          onClick={() => {
                            setShowPatientDrawer(false);
                            navigate(
                              `/admin/citas?citaId=${currentConv.next_appointment?.id_cita}`
                            );
                          }}
                          className="w-full py-2 px-3 rounded-xl bg-white border border-slate-300 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors shadow-2xs cursor-pointer flex items-center justify-center gap-1.5"
                        >
                          <i className="ri-external-link-line"></i>
                          <span>Abrir Cita en Agenda</span>
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="text-center py-3 text-slate-400 space-y-2">
                      <p className="text-xs">Sin citas pendientes.</p>
                      <button
                        onClick={() => {
                          setShowPatientDrawer(false);
                          navigate('/admin/citas');
                        }}
                        className="text-xs font-bold text-emerald-600 hover:text-emerald-700 underline"
                      >
                        + Agendar Cita en Agenda
                      </button>
                    </div>
                  )}
                </div>

                {/* Control de Automatizaciones */}
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2 text-xs">
                  <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
                    <i className="ri-shield-flash-line text-sky-600"></i> Automatizaciones de WhatsApp
                  </span>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Recordatorio 48h con botones</span>
                    <span className="text-emerald-600 font-bold">Activo</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Motor Anti-Huecos de Citas</span>
                    <span className="text-emerald-600 font-bold">Activo</span>
                  </div>
                  <div className="flex items-center justify-between text-slate-600">
                    <span>Encuesta Google Reviews</span>
                    <span className="text-emerald-600 font-bold">Activo</span>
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
