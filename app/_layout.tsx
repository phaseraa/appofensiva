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
import { GreatVibes_400Regular } from '@expo-google-fonts/great-vibes';
import { useFrameworkReady } from '@/hooks/useFrameworkReady';
import { HabitDataProvider } from '@/hooks/useHabitData';
import { FontPreferenceProvider } from '@/hooks/useFontPreference';
import { WallpaperProvider } from '@/hooks/useWallpaperPreference';

SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  useFrameworkReady();

  const [fontsLoaded, fontError] = useFonts({
    'Inter-Regular': Inter_400Regular,
    'Inter-SemiBold': Inter_600SemiBold,
    'Inter-Bold': Inter_700Bold,
    'Inter-ExtraBold': Inter_800ExtraBold,
    'Nunito_400Regular': Nunito_400Regular,
    'Nunito_600SemiBold': Nunito_600SemiBold,
    'Nunito_700Bold': Nunito_700Bold,
    'Nunito_800ExtraBold': Nunito_800ExtraBold,
    'PlayfairDisplay_400Regular': PlayfairDisplay_400Regular,
    'PlayfairDisplay_600SemiBold': PlayfairDisplay_600SemiBold,
    'PlayfairDisplay_700Bold': PlayfairDisplay_700Bold,
    'PlayfairDisplay_900Black': PlayfairDisplay_900Black,
    'BitcountGridDouble_400Regular': BitcountGridDouble_400Regular,
    'BitcountGridDouble_600SemiBold': BitcountGridDouble_600SemiBold,
    'BitcountGridDouble_700Bold': BitcountGridDouble_700Bold,
    'BitcountGridDouble_800ExtraBold': BitcountGridDouble_800ExtraBold,
    'RobotoCondensed_400Regular': RobotoCondensed_400Regular,
    'RobotoCondensed_600SemiBold': RobotoCondensed_600SemiBold,
    'RobotoCondensed_700Bold': RobotoCondensed_700Bold,
    'ArchivoBlack_400Regular': ArchivoBlack_400Regular,
    'Poppins_400Regular': Poppins_400Regular,
    'Poppins_600SemiBold': Poppins_600SemiBold,
    'Poppins_700Bold': Poppins_700Bold,
    'Poppins_800ExtraBold': Poppins_800ExtraBold,
    'Sevillana_400Regular': Sevillana_400Regular,
    'GreatVibes_400Regular': GreatVibes_400Regular,
  });

  useEffect(() => {
    if (fontsLoaded || fontError) {
      SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) {
    return null;
  }

  return (
    <FontPreferenceProvider>
      <WallpaperProvider>
        <HabitDataProvider>
          <Stack screenOptions={{ headerShown: false }}>
            <Stack.Screen name="(tabs)" />
            <Stack.Screen name="+not-found" />
          </Stack>
          <StatusBar style="auto" />
        </HabitDataProvider>
      </WallpaperProvider>
    </FontPreferenceProvider>
  );
}
