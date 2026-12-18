import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import { loadAsync as loadFontAsync, unloadAsync as unloadFontAsync } from 'expo-font';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from '@expo-google-fonts/nunito';
import {
  PlayfairDisplay_400Regular,
  PlayfairDisplay_600SemiBold,
  PlayfairDisplay_700Bold,
  PlayfairDisplay_900Black,
} from '@expo-google-fonts/playfair-display';
import {
  BitcountGridDouble_400Regular,
  BitcountGridDouble_600SemiBold,
  BitcountGridDouble_700Bold,
  BitcountGridDouble_800ExtraBold,
} from '@expo-google-fonts/bitcount-grid-double';
import {
  RobotoCondensed_400Regular,
  RobotoCondensed_600SemiBold,
  RobotoCondensed_700Bold,
} from '@expo-google-fonts/roboto-condensed';
import { ArchivoBlack_400Regular } from '@expo-google-fonts/archivo-black';
import {
  Poppins_400Regular,
  Poppins_600SemiBold,
  Poppins_700Bold,
  Poppins_800ExtraBold,
} from '@expo-google-fonts/poppins';
import { Sevillana_400Regular } from '@expo-google-fonts/sevillana';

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

// Os valores são os assets reais dos arquivos .ttf (não nomes de fonte):
// loadFontAsync exige o arquivo, não uma família já registrada.
const ALIAS_SOURCES: Record<FontOptionId, Record<keyof FontWeights, number | object>> = {
  Nunito: {
    regular: Nunito_400Regular,
    semiBold: Nunito_600SemiBold,
    bold: Nunito_700Bold,
    extraBold: Nunito_800ExtraBold,
  },
  PlayfairDisplay: {
    regular: PlayfairDisplay_400Regular,
    semiBold: PlayfairDisplay_600SemiBold,
    bold: PlayfairDisplay_700Bold,
    extraBold: PlayfairDisplay_900Black,
  },
  BitcountGridDouble: {
    regular: BitcountGridDouble_400Regular,
    semiBold: BitcountGridDouble_600SemiBold,
    bold: BitcountGridDouble_700Bold,
    extraBold: BitcountGridDouble_800ExtraBold,
  },
  RobotoCondensed: {
    regular: RobotoCondensed_400Regular,
    semiBold: RobotoCondensed_600SemiBold,
    bold: RobotoCondensed_700Bold,
    extraBold: RobotoCondensed_700Bold,
  },
  ArchivoBlack: {
    regular: ArchivoBlack_400Regular,
    semiBold: ArchivoBlack_400Regular,
    bold: ArchivoBlack_400Regular,
    extraBold: ArchivoBlack_400Regular,
  },
  Poppins: {
    regular: Poppins_400Regular,
    semiBold: Poppins_600SemiBold,
    bold: Poppins_700Bold,
    extraBold: Poppins_800ExtraBold,
  },
  Sevillana: {
    regular: Sevillana_400Regular,
    semiBold: Sevillana_400Regular,
    bold: Sevillana_400Regular,
    extraBold: Sevillana_400Regular,
  },
};

// A UI inteira usa Inter-* nos estilos. A fonte escolhida é registrada sob
// esses mesmos nomes, então todos os textos trocam de fonte sem editar telas.
const INTER_ALIASES: Array<[keyof FontWeights, string]> = [
  ['regular', 'Inter-Regular'],
  ['semiBold', 'Inter-SemiBold'],
  ['bold', 'Inter-Bold'],
  ['extraBold', 'Inter-ExtraBold'],
];

function isFontOptionId(value: unknown): value is FontOptionId {
  return typeof value === 'string' && FONT_OPTIONS.some((o) => o.id === value);
}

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

  // Troca em tempo real: re-registra a fonte escolhida sob os apelidos Inter-*.
  useEffect(() => {
    const sources = ALIAS_SOURCES[fontFamily];
    (async () => {
      for (const [weight, alias] of INTER_ALIASES) {
        try {
          await unloadFontAsync(alias);
        } catch {
          // ainda não registrada: segue para o registro
        }
        try {
          await loadFontAsync(alias, sources[weight]);
        } catch {
          // mantém o apelido anterior em caso de falha
        }
      }
    })();
  }, [fontFamily]);

  const setFontFamily = useCallback((id: FontOptionId) => {
    setFontFamilyState(id);
    AsyncStorage.setItem(FONT_STORAGE_KEY, id).catch(() => {});
  }, []);

  const value = useMemo(() => ({ fontFamily, setFontFamily }), [fontFamily, setFontFamily]);

  return <FontPreferenceContext.Provider value={value}>{children}</FontPreferenceContext.Provider>;
}
