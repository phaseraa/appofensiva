import { Image, Platform } from 'react-native';
import type { ImageSourcePropType } from 'react-native';
import { Asset } from 'expo-asset';
import { HABIT_COLORS } from './types';

export const BUTTON_COLORS = ['verde', 'azul', 'laranja', 'roxo', 'vermelho', 'turquesa'] as const;
export type ButtonColorName = (typeof BUTTON_COLORS)[number];

export const ICON_KEYS = [
  'agua',
  'academia',
  'leitura',
  'meditacao',
  'salada',
  'dormir',
  'caminhada',
  'escrever',
  'musica',
  'dentes',
  'remedio',
  'sol',
  'computador',
  'casa',
  'arte',
  'corrida',
] as const;
export type IconKey = (typeof ICON_KEYS)[number];

// Cor hexa usada em "Nova meta" → nome do arquivo em assets/botoes_cores.
export const COLOR_TO_NAME: Record<string, ButtonColorName> = {
  '#58CC02': 'verde',
  '#1CB0F6': 'azul',
  '#FF9600': 'laranja',
  '#CE82FF': 'roxo',
  '#FF4B4B': 'vermelho',
  '#00CD9C': 'turquesa',
};

const DEFAULT_COLOR = 'azul';

export function colorNameFor(colorHex: string | undefined | null): ButtonColorName {
  if (!colorHex) return DEFAULT_COLOR;
  return COLOR_TO_NAME[colorHex] ?? DEFAULT_COLOR;
}

// Emojis legados → chaves dos PNGs em assets/icones_final.
export const ICON_EMOJI_TO_KEY: Record<string, IconKey> = {
  '💧': 'agua',
  '🏋️': 'academia',
  '📚': 'leitura',
  '🧘': 'meditacao',
  '🥗': 'salada',
  '😴': 'dormir',
  '🚶': 'caminhada',
  '✍️': 'escrever',
  '🎸': 'musica',
  '🦷': 'dentes',
  '💊': 'remedio',
  '🌞': 'sol',
  '💻': 'computador',
  '🏠': 'casa',
  '🎨': 'arte',
  '🏃': 'corrida',
};

// Ícone salvo pode ser emoji (dados antigos) ou chave nova; sem
// correspondência, cai na primeira (agua).
export function iconKeyFor(icon: string | undefined | null): IconKey {
  if (!icon) return 'agua';
  const byEmoji = ICON_EMOJI_TO_KEY[icon];
  if (byEmoji) return byEmoji;
  if ((ICON_KEYS as readonly string[]).includes(icon)) return icon as IconKey;
  return 'agua';
}

const BUTTON_SOURCES: Record<ButtonColorName, { normal: ImageSourcePropType; pressed: ImageSourcePropType }> = {
  verde: {
    normal: require('../assets/botoes_cores/verde_normal.png'),
    pressed: require('../assets/botoes_cores/verde_apertado.png'),
  },
  azul: {
    normal: require('../assets/botoes_cores/azul_normal.png'),
    pressed: require('../assets/botoes_cores/azul_apertado.png'),
  },
  laranja: {
    normal: require('../assets/botoes_cores/laranja_normal.png'),
    pressed: require('../assets/botoes_cores/laranja_apertado.png'),
  },
  roxo: {
    normal: require('../assets/botoes_cores/roxo_normal.png'),
    pressed: require('../assets/botoes_cores/roxo_apertado.png'),
  },
  vermelho: {
    normal: require('../assets/botoes_cores/vermelho_normal.png'),
    pressed: require('../assets/botoes_cores/vermelho_apertado.png'),
  },
  turquesa: {
    normal: require('../assets/botoes_cores/turquesa_normal.png'),
    pressed: require('../assets/botoes_cores/turquesa_apertado.png'),
  },
};

const ICON_SOURCES: Record<IconKey, ImageSourcePropType> = {
  agua: require('../assets/icones_final/agua.png'),
  academia: require('../assets/icones_final/academia.png'),
  leitura: require('../assets/icones_final/leitura.png'),
  meditacao: require('../assets/icones_final/meditacao.png'),
  salada: require('../assets/icones_final/salada.png'),
  dormir: require('../assets/icones_final/dormir.png'),
  caminhada: require('../assets/icones_final/caminhada.png'),
  escrever: require('../assets/icones_final/escrever.png'),
  musica: require('../assets/icones_final/musica.png'),
  dentes: require('../assets/icones_final/dentes.png'),
  remedio: require('../assets/icones_final/remedio.png'),
  sol: require('../assets/icones_final/sol.png'),
  computador: require('../assets/icones_final/computador.png'),
  casa: require('../assets/icones_final/casa.png'),
  arte: require('../assets/icones_final/arte.png'),
  corrida: require('../assets/icones_final/corrida.png'),
};

export function buttonSources(colorHex: string | undefined | null): {
  normal: ImageSourcePropType;
  pressed: ImageSourcePropType;
} {
  return BUTTON_SOURCES[colorNameFor(colorHex)];
}

export function iconSource(icon: string | undefined | null): ImageSourcePropType {
  return ICON_SOURCES[iconKeyFor(icon)];
}

const ALL_SOURCES: (number | ImageSourcePropType)[] = [
  ...BUTTON_COLORS.flatMap((c) => [BUTTON_SOURCES[c].normal, BUTTON_SOURCES[c].pressed]),
  ...ICON_KEYS.map((k) => ICON_SOURCES[k]),
];

let preloaded = false;

// Pré-carrega todos os PNGs no arranque: no nativo via cache do expo-asset,
// na web via Image.prefetch.
export async function preloadTaskMedia(): Promise<void> {
  if (preloaded) return;
  preloaded = true;
  try {
    if (Platform.OS === 'web') {
      await Promise.all(
        ALL_SOURCES.map((src) => {
          const resolved = Image.resolveAssetSource(src as ImageSourcePropType);
          const uri = resolved?.uri;
          return uri ? Image.prefetch(uri) : Promise.resolve(false);
        })
      );
    } else {
      await Promise.all(
        ALL_SOURCES.map((src) => Asset.fromModule(src as number).downloadAsync())
      );
    }
  } catch {
    // Falha silenciosa: as imagens ainda carregam sob demanda.
  }
}
