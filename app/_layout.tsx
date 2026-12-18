import { useEffect } from 'react';
import { Stack, SplashScreen } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import {
  useFonts,
  Inter_400Regular,
  Inter_600SemiBold,
  Inter_700Bold,
  Inter_800ExtraBold,
} from '@expo-google-fonts/inter';
import { Nunito_700Bold } from '@expo-google-fonts/nunito';
import { PlayfairDisplay_700Bold } from '@expo-google-fonts/playfair-display';
import { RobotoCondensed_700Bold } from '@expo-google-fonts/roboto-condensed';
import { ArchivoBlack_400Regular } from '@expo-google-fonts/archivo-black';
import { Poppins_700Bold } from '@expo-google-fonts/poppins';
import { Sevillana_400Regular } from '@expo-google-fonts/sevillana';
import { GreatVibes_400Regular } from '@expo-google-fonts/great-vibes';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { HabitDataProvider } from '@/hooks/useHabitData';
import { FontPreferenceProvider } from '@/hooks/useFontPreference';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useFrameworkReady();

  const [fontsLoaded, fontError] = useFonts({
    'Inter-Regular': Inter_400Regular,
    'Inter-SemiBold': Inter_600SemiBold,
    'Inter-Bold': Inter_700Bold,
    'Inter-ExtraBold': Inter_800ExtraBold,
    'Nunito_700Bold': Nunito_700Bold,
    'PlayfairDisplay_700Bold': PlayfairDisplay_700Bold,
    'RobotoCondensed_700Bold': RobotoCondensed_700Bold,
    'ArchivoBlack_400Regular': ArchivoBlack_400Regular,
    'Poppins_700Bold': Poppins_700Bold,
    'Sevillana_400Regular': Sevillana_400Regular,
    'GreatVibes_400Regular': GreatVibes_400Regular,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync().catch(() => {});
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <FontPreferenceProvider>
      <HabitDataProvider>
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="+not-found" />
        </Stack>
        <StatusBar style="auto" />
      </HabitDataProvider>
    </FontPreferenceProvider>
  );
}
