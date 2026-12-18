import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View, ScrollView } from 'react-native';
import { Flame, ChevronLeft, ChevronRight, Snowflake } from 'lucide-react-native';
import { useHabitData } from '@/hooks/useHabitData';
import { toDateKey, todayKey, monthName, weekdayShort } from '@/lib/date';

interface Cell {
  key: string;
  day: number;
  weekday: string;
  inMonth: boolean;
  complete: boolean;
  frozen: boolean;
  isToday: boolean;
}

export default function CalendarioScreen() {
  const { data, loading, theme } = useHabitData();
  const now = new Date();
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth());

  const cells = useMemo<Cell[]>(() => {
    const first = new Date(year, month, 1);
    const startOffset = first.getDay();
    const start = new Date(year, month, 1 - startOffset);
    const today = todayKey();
    const result: Cell[] = [];
    for (let i = 0; i < 42; i++) {
      const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + i);
      const key = toDateKey(d);
      const active = data.habits;
      const record = data.history.find((r) => r.date === key);
      const complete =
        !!record && active.length > 0 && active.every((h) => record.completedHabitIds.includes(h.id));
      result.push({
        key,
        day: d.getDate(),
        weekday: weekdayShort(key),
        inMonth: d.getMonth() === month,
        complete,
        frozen: data.frozenDates.includes(key),
        isToday: key === today,
      });
    }
    return result;
  }, [year, month, data.history, data.habits, data.frozenDates]);

  const completeCount = cells.filter((c) => c.complete).length;
  const frozenCount = cells.filter((c) => c.frozen).length;

  const prevMonth = () => {
    if (month === 0) {
      setMonth(11);
      setYear(year - 1);
    } else {
      setMonth(month - 1);
    }
  };
  const nextMonth = () => {
    if (month === 11) {
      setMonth(0);
      setYear(year + 1);
    } else {
      setMonth(month + 1);
    }
  };

  return (
    <View style={[styles.safe, { backgroundColor: theme.background }]}>
      <View style={styles.titleWrap}>
        <Text style={[styles.title, { color: theme.text }]}>Calendário</Text>
      </View>
      <View style={styles.monthRow}>
        <Pressable hitSlop={8} onPress={prevMonth}>
          <ChevronLeft size={26} color={theme.blue} />
        </Pressable>
        <Text style={[styles.monthLabel, { color: theme.text }]}>
          {monthName(month)} de {year}
        </Text>
        <Pressable hitSlop={8} onPress={nextMonth}>
          <ChevronRight size={26} color={theme.blue} />
        </Pressable>
      </View>

      {loading ? null : (
        <ScrollView contentContainerStyle={styles.gridWrap}>
          <View style={styles.weekRow}>
            {cells.slice(0, 7).map((c) => (
              <View key={`w-${c.key}`} style={styles.weekCell}>
                <Text style={[styles.weekLabel, { color: theme.textMuted }]}>{c.weekday}</Text>
              </View>
            ))}
          </View>
          <View style={styles.grid}>
            {cells.map((cell) => (
              <View
                key={cell.key}
                style={[
                  styles.cell,
                  cell.complete && { backgroundColor: theme.orange, borderRadius: 12 },
                  cell.frozen && !cell.complete && { backgroundColor: theme.blueSoft, borderRadius: 12 },
                  cell.isToday && !cell.complete && !cell.frozen && { borderWidth: 2, borderColor: theme.blue, borderRadius: 12 },
                ]}
              >
                {cell.complete ? (
                  <Flame size={20} color={theme.onPrimary} fill={theme.onPrimary} />
                ) : cell.frozen ? (
                  <Snowflake size={18} color={theme.blue} />
                ) : (
                  <Text
                    style={[
                      styles.cellText,
                      { color: theme.text },
                      !cell.inMonth && { color: theme.track },
                      cell.isToday && { color: theme.blue },
                    ]}
                  >
                    {cell.day}
                  </Text>
                )}
              </View>
            ))}
          </View>
          <View style={styles.legend}>
            <Flame size={16} color={theme.orange} fill={theme.orange} />
            <Text style={[styles.legendText, { color: theme.textMuted }]}>
              {completeCount === 0
                ? 'Dias com todas as metas concluídas aparecem com chama'
                : `${completeCount} ${completeCount === 1 ? 'dia perfeito' : 'dias perfeitos'} neste mês`}
            </Text>
          </View>
          {frozenCount > 0 && (
            <View style={styles.legend}>
              <Snowflake size={16} color={theme.blue} />
              <Text style={[styles.legendText, { color: theme.textMuted }]}>
                {frozenCount} {frozenCount === 1 ? 'dia protegido' : 'dias protegidos'} por bloqueio de ofensiva
              </Text>
            </View>
          )}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  titleWrap: {
    paddingHorizontal: 16,
    marginTop: 56,
    marginBottom: 4,
  },
  title: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 26,
  },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginHorizontal: 16,
    marginBottom: 12,
  },
  monthLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: 17,
  },
  gridWrap: {
    padding: 16,
    paddingBottom: 32,
  },
  weekRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  weekCell: {
    flex: 1,
    alignItems: 'center',
  },
  weekLabel: {
    fontFamily: 'Inter-Bold',
    fontSize: 12,
  },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  cell: {
    width: '14.28%',
    aspectRatio: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cellText: {
    fontFamily: 'Inter-SemiBold',
    fontSize: 14,
  },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginTop: 16,
    justifyContent: 'center',
  },
  legendText: {
    fontFamily: 'Inter-Regular',
    fontSize: 13,
    lineHeight: 18,
    flex: 1,
    flexShrink: 1,
  },
});
