import { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import Reanimated, {
  runOnJS,
  useAnimatedStyle,
  useSharedValue,
  withDelay,
  withTiming,
} from 'react-native-reanimated';
import { CircleDollarSign } from 'lucide-react-native';

const DURATION_MS = 1200;

type Props = {
  trigger: number;
  direction: 'spend' | 'earn';
  onFinish: () => void;
};

interface CoinProps {
  index: number;
  direction: 'spend' | 'earn';
  progress: ReturnType<typeof useSharedValue<number>>;
}

function FloatingCoin({ index, direction, progress }: CoinProps) {
  const style = useAnimatedStyle(() => {
    const p = progress.value;
    const rise = p * 130;
    const sway = Math.sin((p * 2 + index) * Math.PI) * 26;
    const spin = p * 360;
    return {
      transform: [
        { translateX: sway },
        { translateY: -rise },
        { rotate: `${spin}deg` },
        { scale: 1 - p * 0.35 },
      ],
      opacity: p < 0.15 ? p / 0.15 : 1 - Math.max(0, (p - 0.7) / 0.3),
    };
  });

  return (
    <Reanimated.View pointerEvents="none" style={[styles.coin, style]}>
      <CircleDollarSign
        size={20 + (index % 3) * 6}
        color={direction === 'spend' ? '#F5A623' : '#4ADE80'}
        fill={direction === 'spend' ? 'rgba(245,166,35,0.25)' : 'rgba(74,222,128,0.25)'}
        strokeWidth={2.5}
      />
    </Reanimated.View>
  );
}

// Chuva/fluxo de moedas exibido sobre a Loja ao gastar ou ganhar Clove Coins.
export function CoinBurst({ trigger, direction, onFinish }: Props) {
  const progress = useSharedValue(1);
  const lastTrigger = useRef(0);

  useEffect(() => {
    if (trigger === 0 || trigger === lastTrigger.current) return;
    lastTrigger.current = trigger;
    progress.value = 0;
    progress.value = withDelay(
      (trigger % 2) * 60,
      withTiming(1, { duration: DURATION_MS }, (finished) => {
        if (finished) runOnJS(onFinish)();
      })
    );
  }, [trigger, progress, onFinish]);

  if (trigger === 0) return null;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {Array.from({ length: 8 }, (_, i) => (
        <FloatingCoin key={`${trigger}-${i}`} index={i} direction={direction} progress={progress} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  coin: {
    position: 'absolute',
    bottom: 180,
    left: '50%',
    marginLeft: -14,
  },
});

