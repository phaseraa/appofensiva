import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from 'react';
import { Image } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const WALLPAPER_STORAGE_KEY = '@app_wallpaper';

export const WALLPAPER_OPTIONS = [
  { id: 'amanhecer', label: 'Amanhecer', source: require('@/assets/images/backgrounds/amanhecer.png') },
  { id: 'oceano', label: 'Oceano', source: require('@/assets/images/backgrounds/oceano.png') },
  { id: 'floresta', label: 'Floresta', source: require('@/assets/images/backgrounds/floresta.png') },
  { id: 'noite', label: 'Noite', source: require('@/assets/images/backgrounds/noite.png') },
] as const;

export type WallpaperId = (typeof WALLPAPER_OPTIONS)[number]['id'];

export interface Wallpaper {
  id: WallpaperId | 'padrao' | 'galeria';
  source: number | { uri: string } | null;
}

interface WallpaperContextValue {
  wallpaper: Wallpaper;
  setWallpaper: (id: WallpaperId | 'padrao') => void;
  setGalleryWallpaper: (uri: string) => void;
  scrimIntensity: number;
  setScrimIntensity: (value: number) => void;
}

const WallpaperContext = createContext<WallpaperContextValue | null>(null);

export function useWallpaper(): WallpaperContextValue {
  const ctx = useContext(WallpaperContext);
  if (!ctx) throw new Error('useWallpaper deve ser usado dentro de WallpaperProvider');
  return ctx;
}

export function WallpaperProvider({ children }: { children: ReactNode }) {
  const [galleryUri, setGalleryUri] = useState<string | null>(null);
  const [selectedId, setSelectedId] = useState<WallpaperId | 'padrao' | 'galeria'>('padrao');
  const [scrimIntensity, setScrimIntensityState] = useState(0.45);
  const selectedIdRef = useRef<WallpaperId | 'padrao' | 'galeria'>('padrao');
  const galleryUriRef = useRef<string | null>(null);
  const scrimIntensityRef = useRef(0.45);

  useEffect(() => {
    (async () => {
      try {
        const raw = await AsyncStorage.getItem(WALLPAPER_STORAGE_KEY);
        if (!raw) return;
        const parsed = JSON.parse(raw) as { id?: unknown; uri?: unknown; scrim?: unknown };
        if (parsed.id === 'galeria' && typeof parsed.uri === 'string') {
          setGalleryUri(parsed.uri);
          galleryUriRef.current = parsed.uri;
          setSelectedId('galeria');
          selectedIdRef.current = 'galeria';
        } else if (WALLPAPER_OPTIONS.some((o) => o.id === parsed.id)) {
          setSelectedId(parsed.id as WallpaperId);
          selectedIdRef.current = parsed.id as WallpaperId;
        }
        if (typeof parsed.scrim === 'number' && parsed.scrim >= 0 && parsed.scrim <= 1) {
          setScrimIntensityState(parsed.scrim);
          scrimIntensityRef.current = parsed.scrim;
        }
      } catch {
        // fallback silencioso: sem wallpaper
      }
    })();
  }, []);

  const persist = (id: WallpaperId | 'padrao' | 'galeria', uri?: string | null, scrim?: number) => {
    AsyncStorage.setItem(
      WALLPAPER_STORAGE_KEY,
      JSON.stringify({ id, uri, ...(scrim !== undefined ? { scrim } : {}) })
    ).catch(() => {});
  };

  const setWallpaper = useCallback((id: WallpaperId | 'padrao') => {
    setSelectedId(id);
    selectedIdRef.current = id;
    if (id === 'padrao') {
      setGalleryUri(null);
      galleryUriRef.current = null;
    }
    persist(id, galleryUriRef.current, scrimIntensityRef.current);
  }, []);

  const setGalleryWallpaper = useCallback((uri: string) => {
    setGalleryUri(uri);
    galleryUriRef.current = uri;
    setSelectedId('galeria');
    selectedIdRef.current = 'galeria';
    persist('galeria', uri, scrimIntensityRef.current);
  }, []);

  const wallpaper = useMemo<Wallpaper>(() => {
    if (selectedId === 'galeria' && galleryUri) {
      Image.prefetch(galleryUri).catch(() => {});
      return { id: 'galeria', source: { uri: galleryUri } };
    }
    if (selectedId === 'padrao') return { id: 'padrao', source: null };
    const option = WALLPAPER_OPTIONS.find((o) => o.id === selectedId);
    return option ? { id: option.id, source: option.source } : { id: 'padrao', source: null };
  }, [selectedId, galleryUri]);

  const setScrimIntensity = useCallback((value: number) => {
    const clamped = Math.min(1, Math.max(0, value));
    setScrimIntensityState(clamped);
    scrimIntensityRef.current = clamped;
    persist(selectedIdRef.current, galleryUriRef.current, clamped);
  }, []);

  const value = useMemo(
    () => ({ wallpaper, setWallpaper, setGalleryWallpaper, scrimIntensity, setScrimIntensity }),
    [wallpaper, setWallpaper, setGalleryWallpaper, scrimIntensity, setScrimIntensity]
  );

  return <WallpaperContext.Provider value={value}>{children}</WallpaperContext.Provider>;
}
