/**
 * Generador de alertas sonoras y notificaciones push de escritorio para ClinicNova
 * Utiliza Web Audio API (cero dependencias externas, cero lag, 100% offline-ready)
 */

type ChimeType = 'cancelada' | 'modificada' | 'creada' | 'adelantada' | 'test';

let audioCtx: AudioContext | null = null;
let isUnlocked = false;

function getAudioContext(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
  if (!AudioContextClass) return null;

  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }

  if (audioCtx.state === 'suspended') {
    audioCtx.resume().catch(() => {});
  }

  return audioCtx;
}

// Desbloqueo proactivo en el primer gesto del usuario (requerido por navegadores modernos)
if (typeof window !== 'undefined') {
  const unlockAudio = () => {
    if (isUnlocked) return;
    const ctx = getAudioContext();
    if (ctx) {
      if (ctx.state === 'suspended') {
        ctx.resume().then(() => {
          isUnlocked = true;
        }).catch(() => {});
      } else {
        isUnlocked = true;
      }
    }
  };

  ['click', 'touchstart', 'keydown'].forEach((event) => {
    window.addEventListener(event, unlockAudio, { once: true, passive: true });
  });
}

/**
 * Sintetiza un tono armónico con curvas suaves de ataque y desvanecimiento
 */
function playTone(
  ctx: AudioContext,
  freq: number,
  startTime: number,
  duration: number,
  type: OscillatorType = 'sine',
  peakGain = 0.2
) {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(freq, startTime);

  // Curva de envolvente ADSR suave para evitar clics acústicos
  gain.gain.setValueAtTime(0.0001, startTime);
  gain.gain.exponentialRampToValueAtTime(peakGain, startTime + 0.02);
  gain.gain.exponentialRampToValueAtTime(0.0001, startTime + duration);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(startTime);
  osc.stop(startTime + duration + 0.05);
}

/**
 * Reproduce el timbre correspondiente al tipo de evento clínico
 */
export function playChime(type: ChimeType) {
  try {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }

    const now = ctx.currentTime;

    switch (type) {
      case 'cancelada':
        // Tono de advertencia descendente y profesional: Re5 (587.33Hz) -> La4 (440Hz)
        playTone(ctx, 587.33, now, 0.18, 'sine', 0.22);
        playTone(ctx, 440.00, now + 0.16, 0.35, 'triangle', 0.20);
        break;

      case 'modificada':
        // Tono de actualización ágil ascendente: Do5 (523.25Hz) -> Sol5 (783.99Hz)
        playTone(ctx, 523.25, now, 0.12, 'sine', 0.18);
        playTone(ctx, 783.99, now + 0.10, 0.28, 'sine', 0.20);
        break;

      case 'adelantada':
        // Tono vibrante de hueco recuperado: Mi5 (659.25Hz) -> La5 (880Hz)
        playTone(ctx, 659.25, now, 0.10, 'sine', 0.18);
        playTone(ctx, 880.00, now + 0.08, 0.22, 'triangle', 0.22);
        break;

      case 'creada':
        // Tri-tono armónico de nueva reserva: Do5 (523.25Hz) -> Mi5 (659.25Hz) -> Sol5 (783.99Hz)
        playTone(ctx, 523.25, now, 0.09, 'sine', 0.15);
        playTone(ctx, 659.25, now + 0.08, 0.09, 'sine', 0.18);
        playTone(ctx, 783.99, now + 0.16, 0.28, 'sine', 0.22);
        break;

      case 'test':
      default:
        // Pequeño bip de confirmación
        playTone(ctx, 783.99, now, 0.12, 'sine', 0.15);
        break;
    }
  } catch (err) {
    console.warn('[AudioAlert] No se pudo reproducir el timbre:', err);
  }
}

/**
 * Solicita permisos de notificación de escritorio al navegador
 */
export async function requestDesktopNotificationPermission(): Promise<NotificationPermission> {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'denied';
  }
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  return await Notification.requestPermission();
}

/**
 * Emite una notificación nativa del sistema operativo si la pestaña está en segundo plano
 */
export function showDesktopNotification(
  title: string,
  body: string,
  onClick?: () => void
) {
  if (typeof window === 'undefined' || !('Notification' in window)) return;
  if (Notification.permission !== 'granted') return;

  try {
    const notif = new Notification(title, {
      body,
      icon: '/icons/icon-192x192.png',
      badge: '/favicon-32x32.png',
      tag: 'clinicnova-alert',
    });

    if (onClick) {
      notif.onclick = () => {
        window.focus();
        onClick();
        notif.close();
      };
    }
  } catch (err) {
    console.warn('[AudioAlert] Error mostrando notificación de escritorio:', err);
  }
}
