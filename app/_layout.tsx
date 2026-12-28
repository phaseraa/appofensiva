import { useEffect } from 'react';
import { Stack, SplashScreen } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useFonts } from 'expo-font';
import {
  Nunito_400Regular,
  Nunito_600SemiBold,
  Nunito_700Bold,
  Nunito_800ExtraBold,
} from '@expo-google-fonts/nunito';
import { GreatVibes_400Regular } from '@expo-google-fonts/great-vibes';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { HabitDataProvider } from '@/hooks/useHabitData';
import { FontPreferenceProvider } from '@/hooks/useFontPreference';
import { WallpaperProvider } from '@/hooks/useWallpaperPreference';
import { RootErrorBoundary } from '@/components/RootErrorBoundary';
import { TutorialTargetsProvider } from '@/hooks/useTutorialTargets';

SplashScreen.preventAutoHideAsync().catch(() => {
  // Sem splash gerenciado (ex.: APK sem expo-splash-screen nativo): segue o fluxo.
});

export default function RootLayout() {
  useFrameworkReady();

  const [fontsLoaded, fontError] = useFonts({
    'Nunito_400Regular': Nunito_400Regular,
    'Nunito_600SemiBold': Nunito_600SemiBold,
    'Nunito_700Bold': Nunito_700Bold,
    'Nunito_800ExtraBold': Nunito_800ExtraBold,
    'GreatVibes_400Regular': GreatVibes_400Regular,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {
        // já oculta ou indisponível: não bloqueia a renderização
      });
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <RootErrorBoundary>
      <FontPreferenceProvider>
        <WallpaperProvider>
          <TutorialTargetsProvider>
            <HabitDataProvider>
              <Stack screenOptions={{ headerShown: false }}>
                <Stack.Screen name="(tabs)" />
                <Stack.Screen name="+not-found" />
              </Stack>
              <StatusBar style="auto" />
            </HabitDataProvider>
          </TutorialTargetsProvider>
        </WallpaperProvider>
      </FontPreferenceProvider>
    </RootErrorBoundary>
  );
}
