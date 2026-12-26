import winSoundAsset from '@/assets/sounds/win.mp3';

interface SoundLike {
  setOnPlaybackStatusUpdate: (cb: (status: { didJustFinish?: boolean }) => void) => void;
  playAsync: () => Promise<void>;
  stopAsync: () => Promise<void>;
  unloadAsync: () => Promise<void>;
}

type SoundStatic = {
  createAsync: (source: unknown) => Promise<{ sound: SoundLike }>;
};

let soundRef: SoundLike | null = null;
let isBusy = false;

// Carrega o expo-av de forma preguiçosa: em ambientes sem o módulo nativo
// (Expo Go / web) o som é simplesmente ignorado, sem derrubar o app.
function loadAudio(): SoundStatic | null {
  try {
    const expoAv = require('expo-av') as { Audio?: { Sound?: unknown } } | undefined;
    const Sound = expoAv?.Audio?.Sound;
    if (!Sound || typeof (Sound as { createAsync?: unknown }).createAsync !== 'function') {
      return null;
    }
    return Sound as SoundStatic;
  } catch {
    return null;
  }
}

export async function playWinSound(): Promise<void> {
  if (isBusy) return; // evita disparos duplicados
  const Sound = loadAudio();
  if (!Sound) return;
  isBusy = true;
  try {
    const { sound } = await Sound.createAsync(winSoundAsset);
    soundRef = sound;
    sound.setOnPlaybackStatusUpdate((status) => {
      if (status.didJustFinish) {
        stopWinSound();
      }
    });
    await sound.playAsync();
  } catch {
    // som indisponível: segue sem áudio
    soundRef = null;
  } finally {
    isBusy = false;
  }
}

export async function stopWinSound(): Promise<void> {
  const sound = soundRef;
  soundRef = null;
  if (!sound) return;
  try {
    await sound.stopAsync();
  } catch {
    // ignora: já parado/descarregado
  }
  try {
    await sound.unloadAsync();
  } catch {
    // ignora: já descarregado
  }
}
