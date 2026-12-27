import confirmSoundAsset from '@/assets/sounds/confirm.wav';

type SoundStatic = {
  createAsync: (source: unknown) => Promise<{ sound: { playAsync: () => Promise<void>; unloadAsync: () => Promise<void> } }>;
};

// Mesmo padrão do playTabSound: expo-av carregado de forma preguiçosa; em
// ambientes sem o módulo nativo (web/Expo Go) a compra é silenciosa.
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

let lastCoinAt = 0;

export async function playCoinSound(): Promise<void> {
  const now = Date.now();
  if (now - lastCoinAt < 120) return; // evita disparos duplicados no mesmo toque
  lastCoinAt = now;
  const Sound = loadAudio();
  if (!Sound) return;
  try {
    const { sound } = await Sound.createAsync(confirmSoundAsset);
    await sound.playAsync();
    await sound.unloadAsync();
  } catch {
    // som indisponível: segue sem áudio
  }
}
