import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  type ReactNode,
} from 'react';
import { loadAsync as loadFontAsync, unloadAsync as unloadFontAsync } from 'expo-font';
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from '@expo-google-fonts/nunito';

interface FontWeights {
  regular: string;
  semiBold: string;
  bold: string;
  extraBold: string;
}

// Fonte única do app: Nunito. A UI inteira usa os apelidos Inter-* nos
// estilos; a Nunito é registrada sob esses mesmos nomes.
const NUNITO_SOURCES: Record<keyof FontWeights, number | object> = {
  regular: Nunito_400Regular,
  semiBold: Nunito_600SemiBold,
  bold: Nunito_700Bold,
  extraBold: Nunito_800ExtraBold,
};

const INTER_ALIASES: Array<[keyof FontWeights, string]> = [
  ['regular', 'Inter-Regular'],
  ['semiBold', 'Inter-SemiBold'],
  ['bold', 'Inter-Bold'],
  ['extraBold', 'Inter-ExtraBold'],
];

interface FontPreferenceContextValue {
  fontFamily: 'Nunito';
}

const FontPreferenceContext = createContext<FontPreferenceContextValue | null>(null);

export function useFontPreference(): FontPreferenceContextValue {
  const ctx = useContext(FontPreferenceContext);
  if (!ctx) throw new Error('useFontPreference deve ser usado dentro de FontPreferenceProvider');
  return ctx;
}

export function FontPreferenceProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    (async () => {
      for (const [weight, alias] of INTER_ALIASES) {
        try {
          await unloadFontAsync(alias);
        } catch {
          // ainda não registrada: segue para o registro
        }
        try {
          await loadFontAsync(alias, NUNITO_SOURCES[weight]);
        } catch {
          // mantém o apelido anterior em caso de falha
        }
      }
    })();
  }, []);

  const value = useMemo(() => ({ fontFamily: 'Nunito' as const }), []);

  return <FontPreferenceContext.Provider value={value}>{children}</FontPreferenceContext.Provider>;
}
