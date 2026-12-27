import tapSoundAsset from '@/assets/sounds/tap.wav';

type SoundStatic = {
  createAsync: (source: unknown) => Promise<{ sound: { playAsync: () => Promise<void>; unloadAsync: () => Promise<void> } }>;
};

// Mesmo padrão do playWinSound: expo-av carregado de forma preguiçosa; em
// ambientes sem o módulo nativo (web/Expo Go) o toque é silencioso.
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

let lastTapAt = 0;

export async function playTabSound(): Promise<void> {
  const now = Date.now();
  if (now - lastTapAt < 120) return; // evita disparos duplicados no mesmo toque
  lastTapAt = now;
  const Sound = loadAudio();
  if (!Sound) return;
  try {
    const { sound } = await Sound.createAsync(tapSoundAsset);
    await sound.playAsync();
    await sound.unloadAsync();
  } catch {
    // som indisponível: segue sem áudio
  }
}
