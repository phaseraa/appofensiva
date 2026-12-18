export interface ThemeColors {
  background: string;
  card: string;
  cardAlt: string;
  border: string;
  text: string;
  textMuted: string;
  primary: string;
  primaryDark: string;
  primarySoft: string;
  blue: string;
  blueSoft: string;
  orange: string;
  orangeSoft: string;
  red: string;
  yellow: string;
  track: string;
  cat: string;
  overlay: string;
  onPrimary: string;
}

export const lightColors: ThemeColors = {
  background: '#FFFFFF',
  card: '#FFFFFF',
  cardAlt: '#F7F7F7',
  border: '#E5E5E5',
  text: '#3C3C3C',
  textMuted: '#777777',
  primary: '#1CB0F6',
  primaryDark: '#1899D6',
  primarySoft: '#EBF8FF',
  blue: '#1CB0F6',
  blueSoft: '#E6F6FF',
  orange: '#FF9600',
  orangeSoft: '#FFF4E0',
  red: '#FF4B4B',
  yellow: '#FFC800',
  track: '#E5E5E5',
  cat: '#FFB25C',
  overlay: 'rgba(0,0,0,0.45)',
  onPrimary: '#FFFFFF',
};

export const darkColors: ThemeColors = {
  background: '#131F24',
  card: '#1F2B32',
  cardAlt: '#2A3840',
  border: '#37464F',
  text: '#F1F7FB',
  textMuted: '#8CA0A8',
  primary: '#1CB0F6',
  primaryDark: '#1899D6',
  primarySoft: '#0F2942',
  blue: '#1CB0F6',
  blueSoft: '#173242',
  orange: '#FF9600',
  orangeSoft: '#3A2C14',
  red: '#FF4B4B',
  yellow: '#FFC800',
  track: '#37464F',
  cat: '#FFB25C',
  overlay: 'rgba(0,0,0,0.65)',
  onPrimary: '#FFFFFF',
};
