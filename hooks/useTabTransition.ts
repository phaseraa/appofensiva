import { useEffect } from 'react';
import { usePathname } from 'expo-router';
import { useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';

// Transição Liquid Glass entre abas: fade curto + slide horizontal na
// direção da aba clicada (esquerda/direita), tudo na UI thread.
export function useTabTransition(tabName: string, tabIndex: number) {
  const pathname = usePathname();
  const isActive =
    tabIndex === 0
      ? pathname === '/' || pathname === '' || pathname.startsWith('/index')
      : pathname.startsWith(`/${tabName}`);

  const opacity = useSharedValue(1);
  const translateX = useSharedValue(0);

  useEffect(() => {
    if (!isActive) return;
    opacity.value = 0;
    translateX.value = tabIndex === 0 ? -18 : 18;
    opacity.value = withTiming(1, { duration: 160 });
    translateX.value = withTiming(0, { duration: 160 });
  }, [isActive, tabIndex, opacity, translateX]);

  const transitionStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }],
  }));

  return { transitionStyle };
}
