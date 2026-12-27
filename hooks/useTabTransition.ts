import { useCallback } from 'react';
import { useFocusEffect, usePathname } from 'expo-router';
import {
  useAnimatedStyle,
  useSharedValue,
  withTiming,
  Easing,
} from 'react-native-reanimated';

// Transição Liquid Glass entre abas: ao ganhar foco, o conteúdo raiz da tela
// faz fade (0 → 1) + slide horizontal (±20 → 0) na direção da aba clicada,
// com Animated.parallel na UI thread.
export function useTabTransition(tabName: string, tabIndex: number) {
  const pathname = usePathname();
  const isActive =
    tabIndex === 0
      ? pathname === '/' || pathname === '' || pathname.startsWith('/index')
      : pathname.startsWith(`/${tabName}`);

  const opacity = useSharedValue(1);
  const translateX = useSharedValue(0);

  useFocusEffect(
    useCallback(() => {
      if (!isActive) return;
      opacity.value = 0;
      translateX.value = tabIndex === 0 ? -20 : 20;
      opacity.value = withTiming(1, { duration: 180, easing: Easing.out(Easing.quad) });
      translateX.value = withTiming(0, { duration: 180, easing: Easing.out(Easing.quad) });
    }, [isActive, tabIndex, opacity, translateX])
  );

  const transitionStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateX: translateX.value }],
  }));

  return { transitionStyle };
}
