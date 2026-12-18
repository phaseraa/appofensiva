import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { FadeIn, FadeInDown } from 'react-native-reanimated';
import { Plus, Snowflake } from 'lucide-react-native';
import { useHabitData } from '@/hooks/useHabitData';
import { AppHeader } from '@/components/AppHeader';
import { SettingsModal } from '@/components/SettingsModal';
import { HabitPath, buildPathEntries } from '@/components/HabitPath';
import { CatMascot, type CatMood } from '@/components/CatMascot';
import { XP_PER_TASK, XP_DAY_BONUS } from '@/lib/types';

export default function HojeScreen() {
  const {
    data,
    loading,
    theme,
    streak,
    streakGuaranteed,
    dayComplete,
    completedCount,
    activeHabits,
    progress,
    todayRecord,
    isChestOpen,
    openChest,
    toggleHabit,
  } = useHabitData();
  const [settingsOpen, setSettingsOpen] = useState(false);

  const entries = useMemo(
    () =>
      buildPathEntries(
        activeHabits,
        todayRecord?.completedHabitIds ?? [],
        dayComplete
      ),
    [activeHabits, todayRecord, dayComplete]
  );

  const catMood: CatMood = dayComplete
    ? 'celebrating'
    : streak > 0 && !streakGuaranteed
      ? 'worried'
      : 'idle';

  return (
    <View style={[styles.safe, { backgroundColor: theme.background }]}>
      <AppHeader onOpenSettings={() => setSettingsOpen(true)} />

      <View style={styles.freezeStrip}>
        <Snowflake size={16} color={data.freezes > 0 ? theme.blue : theme.track} />
        <Text style={[styles.freezeText, { color: theme.textMuted }]}>
          {data.freezes > 0
            ? `${data.freezes} bloqueio(s) de ofensiva ativo(s)`
            : 'Sem bloqueios de ofensiva'}
        </Text>
        <Text style={[styles.freezeXp, { color: theme.textMuted }]}>
          +{XP_PER_TASK} XP por tarefa · +{XP_DAY_BONUS} XP ao fechar o dia
        </Text>
      </View>

      {loading ? null : activeHabits.length === 0 ? (
        <EmptyState theme={theme} />
      ) : (
        <>
          <CatMascot mood={catMood} theme={theme} />
          <Animated.View entering={FadeIn.delay(80)} style={styles.pathWrap}>
            <HabitPath
              entries={entries}
              theme={theme}
              isChestOpen={isChestOpen}
              openChest={openChest}
              toggleHabit={toggleHabit}
            />
          </Animated.View>
        </>
      )}

      <SettingsModal visible={settingsOpen} onClose={() => setSettingsOpen(false)} />
    </View>
  );
}

function EmptyState({ theme }: { theme: ReturnType<typeof useHabitData>['theme'] }) {
  return (
    <Animated.View entering={FadeInDown} style={styles.empty}>
      <Text style={styles.emptyCat}>🐱</Text>
      <Text style={[styles.emptyTitle, { color: theme.text }]}>Nenhuma meta ainda</Text>
      <Text style={[styles.emptyText, { color: theme.textMuted }]}>
        Crie sua primeira meta diária na aba Metas e comece sua ofensiva!
      </Text>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  freezeStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingHorizontal: 16,
    paddingVertical: 8,
  },
  freezeText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 12,
  },
  freezeXp: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    marginLeft: 'auto',
  },
  pathWrap: {
    flex: 1,
    paddingHorizontal: 16,
  },
  empty: {
    alignItems: 'center',
    paddingVertical: 48,
    paddingHorizontal: 24,
    gap: 8,
  },
  emptyCat: {
    fontSize: 56,
  },
  emptyTitle: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 20,
  },
  emptyText: {
    fontFamily: 'Inter-Regular',
    fontSize: 14,
    lineHeight: 20,
    textAlign: 'center',
  },
});
