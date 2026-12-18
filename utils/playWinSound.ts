import { Audio } from 'expo-av';
import winSoundAsset from '@/assets/sounds/win.mp3';

let soundRef: Audio.Sound | null = null;
let isBusy = false;

export async function playWinSound(): Promise<void> {
  if (isBusy) return; // evita disparos duplicados
  isBusy = true;
  try {
    const { sound } = await Audio.Sound.createAsync(winSoundAsset);
    soundRef = sound;
    sound.setOnPlaybackStatusUpdate((status) => {
      if ('didJustFinish' in status && status.didJustFinish) {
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
