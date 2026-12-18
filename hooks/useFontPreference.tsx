import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ComponentProps,
  type ComponentRef,
  type ReactNode,
} from 'react';
import { forwardRef } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  StyleSheet,
  Text as ImportedText,
  TextInput as ImportedTextInput,
  type StyleProp,
  type TextStyle,
} from 'react-native';

const FONT_STORAGE_KEY = '@app_font_family';

export const FONT_OPTIONS = [
  { id: 'Nunito', label: 'Nunito', previewFamily: 'Nunito_700Bold' },
  { id: 'PlayfairDisplay', label: 'Playfair Display', previewFamily: 'PlayfairDisplay_700Bold' },
  { id: 'BitcountGridDouble', label: 'Bitcount Grid Double', previewFamily: 'BitcountGridDouble_700Bold' },
  { id: 'RobotoCondensed', label: 'Roboto Condensed', previewFamily: 'RobotoCondensed_700Bold' },
  { id: 'ArchivoBlack', label: 'Archivo Black', previewFamily: 'ArchivoBlack_400Regular' },
  { id: 'Poppins', label: 'Poppins', previewFamily: 'Poppins_700Bold' },
  { id: 'Sevillana', label: 'Sevillana', previewFamily: 'Sevillana_400Regular' },
] as const;

export type FontOptionId = (typeof FONT_OPTIONS)[number]['id'];

interface FontWeights {
  regular: string;
  semiBold: string;
  bold: string;
  extraBold: string;
}

const ALIAS_SOURCES: Record<FontOptionId, FontWeights> = {
  Nunito: {
    regular: 'Nunito_400Regular',
    semiBold: 'Nunito_600SemiBold',
    bold: 'Nunito_700Bold',
    extraBold: 'Nunito_800ExtraBold',
  },
  PlayfairDisplay: {
    regular: 'PlayfairDisplay_400Regular',
    semiBold: 'PlayfairDisplay_600SemiBold',
    bold: 'PlayfairDisplay_700Bold',
    extraBold: 'PlayfairDisplay_900Black',
  },
  BitcountGridDouble: {
    regular: 'BitcountGridDouble_400Regular',
    semiBold: 'BitcountGridDouble_600SemiBold',
    bold: 'BitcountGridDouble_700Bold',
    extraBold: 'BitcountGridDouble_800ExtraBold',
  },
  RobotoCondensed: {
    regular: 'RobotoCondensed_400Regular',
    semiBold: 'RobotoCondensed_600SemiBold',
    bold: 'RobotoCondensed_700Bold',
    extraBold: 'RobotoCondensed_700Bold',
  },
  ArchivoBlack: {
    regular: 'ArchivoBlack_400Regular',
    semiBold: 'ArchivoBlack_400Regular',
    bold: 'ArchivoBlack_400Regular',
    extraBold: 'ArchivoBlack_400Regular',
  },
  Poppins: {
    regular: 'Poppins_400Regular',
    semiBold: 'Poppins_600SemiBold',
    bold: 'Poppins_700Bold',
    extraBold: 'Poppins_800ExtraBold',
  },
  Sevillana: {
    regular: 'Sevillana_400Regular',
    semiBold: 'Sevillana_400Regular',
    bold: 'Sevillana_400Regular',
    extraBold: 'Sevillana_400Regular',
  },
};

// Os estilos do app referenciam Inter-*; o patch global abaixo resolve esses
// nomes para a fonte escolhida em tempo de renderização, sem editar telas.
const INTER_WEIGHT_BY_FAMILY: Record<string, keyof FontWeights> = {
  'Inter-Regular': 'regular',
  'Inter-SemiBold': 'semiBold',
  'Inter-Bold': 'bold',
  'Inter-ExtraBold': 'extraBold',
};

// Captura os componentes originais ANTES do patch do módulo (o acesso via
// import acontece na avaliação do módulo, então aqui ainda são os originais).
const OriginalText = ImportedText;
const OriginalTextInput = ImportedTextInput;

interface FontPreferenceContextValue {
  fontFamily: FontOptionId;
  setFontFamily: (id: FontOptionId) => void;
}

const FontPreferenceContext = createContext<FontPreferenceContextValue | null>(null);

export function useFontPreference(): FontPreferenceContextValue {
  const ctx = useContext(FontPreferenceContext);
  if (!ctx) throw new Error('useFontPreference deve ser usado dentro de FontPreferenceProvider');
  return ctx;
}

function resolveInterFamily(family: unknown, selected: FontOptionId): string | undefined {
  if (typeof family !== 'string') return undefined;
  const weight = INTER_WEIGHT_BY_FAMILY[family];
  return weight ? ALIAS_SOURCES[selected][weight] : undefined;
}

function withResolvedFont(style: StyleProp<TextStyle>, selected: FontOptionId): StyleProp<TextStyle> {
  const flat = StyleSheet.flatten(style) as TextStyle | undefined;
  const resolved = resolveInterFamily(flat?.fontFamily, selected);
  if (!resolved || resolved === flat?.fontFamily) return style;
  return [style, { fontFamily: resolved }];
}

function useSelectedFont(): FontOptionId {
  const ctx = useContext(FontPreferenceContext);
  return ctx?.fontFamily ?? 'Nunito';
}

function FontAwareText({ style, ...rest }: ComponentProps<typeof OriginalText>) {
  const selected = useSelectedFont();
  return <OriginalText {...rest} style={withResolvedFont(style, selected)} />;
}

const FontAwareTextInput = forwardRef<
  ComponentRef<typeof OriginalTextInput>,
  ComponentProps<typeof OriginalTextInput>
>(function FontAwareTextInput({ style, ...rest }, ref) {
  const selected = useSelectedFont();
  return <OriginalTextInput {...rest} ref={ref} style={withResolvedFont(style, selected)} />;
});

declare const require: (id: string) => Record<string, unknown>;

// Substitui Text/TextInput no próprio módulo react-native: qualquer
// `import { Text } from 'react-native'` passa a renderizar o wrapper, que
// consome o contexto e re-renderiza quando a fonte muda.
const RNModule = require('react-native');
Object.defineProperty(RNModule, 'Text', {
  value: FontAwareText,
  configurable: true,
  enumerable: true,
  writable: true,
});
Object.defineProperty(RNModule, 'TextInput', {
  value: FontAwareTextInput,
  configurable: true,
  enumerable: true,
  writable: true,
});

function isFontOptionId(value: unknown): value is FontOptionId {
  return typeof value === 'string' && FONT_OPTIONS.some((o) => o.id === value);
}

export function FontPreferenceProvider({ children }: { children: ReactNode }) {
  const [fontFamily, setFontFamilyState] = useState<FontOptionId>('Nunito');

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(FONT_STORAGE_KEY);
        if (isFontOptionId(raw)) setFontFamilyState(raw);
      } catch {
        // fallback silencioso: Nunito
      }
    })();
  }, []);

  const setFontFamily = useCallback((id: FontOptionId) => {
    setFontFamilyState(id);
    AsyncStorage.setItem(FONT_STORAGE_KEY, id).catch(() => {});
  }, []);

  const value = useMemo(() => ({ fontFamily, setFontFamily }), [fontFamily, setFontFamily]);

  return <FontPreferenceContext.Provider value={value}>{children}</FontPreferenceContext.Provider>;
}
