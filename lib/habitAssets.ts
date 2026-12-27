import type { ImageSourcePropType } from 'react-native';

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

// Mapeia a cor hexa já usada no app (HABIT_COLORS) para o nome do arquivo.
export const COLOR_TO_NAME: Record<string, ButtonColorName> = {
  '#58CC02': 'verde',
  '#1CB0F6': 'azul',
  '#FF9600': 'laranja',
  '#CE82FF': 'roxo',
  '#FF4B4B': 'vermelho',
  '#00CD9C': 'turquesa',
};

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

export function colorNameFor(colorHex: string): ButtonColorName {
  return COLOR_TO_NAME[colorHex] ?? 'azul';
}

// Ícone salvo pode ser emoji (dados antigos) ou chave nova; sem
// correspondência, cai na primeira (agua).
export function iconKeyFor(icon: string): IconKey {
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

export function buttonSources(colorHex: string): { normal: ImageSourcePropType; pressed: ImageSourcePropType } {
  return BUTTON_SOURCES[colorNameFor(colorHex)];
}

export function iconSource(icon: string): ImageSourcePropType {
  return ICON_SOURCES[iconKeyFor(icon)];
}

export const ALL_BUTTON_SOURCES: ImageSourcePropType[] = BUTTON_COLORS.flatMap((c) => [
  BUTTON_SOURCES[c].normal,
  BUTTON_SOURCES[c].pressed,
]);

export const ALL_ICON_SOURCES: ImageSourcePropType[] = ICON_KEYS.map((k) => ICON_SOURCES[k]);
