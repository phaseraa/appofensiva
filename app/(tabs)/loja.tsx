import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Reanimated from 'react-native-reanimated';
import { Feather } from '@expo/vector-icons';
import { Snowflake } from 'lucide-react-native';
import { useHabitData } from '@/hooks/useHabitData';
import { useTabTransition } from '@/hooks/useTabTransition';
import { playCoinSound } from '@/utils/playCoinSound';
import { CoinBurst } from '@/components/CoinBurst';
import { POTION_DURATION_MS, POTION_COIN_COST, FREEZE_COIN_COST, MAX_FREEZES } from '@/lib/types';

const POTION_DURATION_MIN = POTION_DURATION_MS / 60000;

export default function LojaScreen() {
  const { data, theme, streak, buyFreeze, buyPotion, activatePotion, xpBoostActive } = useHabitData();
  const { transitionStyle } = useTabTransition('loja', 2);
  const [coinBurst, setCoinBurst] = useState<{ trigger: number; direction: 'spend' | 'earn' } | null>(null);
  const canBuyFreeze = data.freezes < MAX_FREEZES && data.cloveCoins >= FREEZE_COIN_COST;
  const canBuyPotion = data.cloveCoins >= POTION_COIN_COST;
  const canUsePotion = data.potions > 0 && !xpBoostActive;

  const fireBurst = (direction: 'spend' | 'earn') => {
    void playCoinSound();
    setCoinBurst((prev) => ({ trigger: (prev?.trigger ?? 0) + 1, direction }));
  };

  const handleBuyFreeze = () => {
    if (!canBuyFreeze) return;
    buyFreeze();
    fireBurst('spend');
  };

  const handleBuyPotion = () => {
    if (!canBuyPotion) return;
    buyPotion();
    fireBurst('spend');
  };

  const handleUsePotion = () => {
    if (!canUsePotion) return;
    activatePotion();
    fireBurst('earn');
  };

  return (
    <Reanimated.View style={[styles.safe, { backgroundColor: theme.background }, transitionStyle]}>
      <ScrollView contentContainerStyle={styles.scroll} showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: theme.text }]}>Loja da Clove</Text>

        <CoinBurst
          trigger={coinBurst?.trigger ?? 0}
          direction={coinBurst?.direction ?? 'spend'}
          onFinish={() => setCoinBurst(null)}
        />
        <View style={[styles.coinBalanceCard, { backgroundColor: theme.blueSoft, borderColor: theme.yellow, borderWidth: 2 }]}>
          <Feather name="dollar-sign" size={24} color="#F5A623" />
          <Text style={[styles.coinBalanceText, { color: theme.text }]}>{data.cloveCoins} Clove Coins</Text>
        </View>
        <Text style={[styles.section, { color: theme.textMuted }]}>Consumíveis</Text>
        <View style={[styles.shopCard, { backgroundColor: theme.blueSoft }]}>
          <Snowflake size={28} color={theme.blue} />
          <Text style={[styles.shopInfo, { color: theme.text }]}>
            Escudo da Clove · {data.freezes} de {MAX_FREEZES}
          </Text>
          <Text style={[styles.shopHint, { color: theme.textMuted }]}>
            Protege sua ofensiva se você perder um dia.
          </Text>
          <Pressable
            style={[styles.buyButton, { backgroundColor: canBuyFreeze ? theme.primary : theme.track }]}
            onPress={handleBuyFreeze}
            disabled={!canBuyFreeze}
          >
            <Text style={[styles.buyButtonText, { color: theme.onPrimary }]}>
              {canBuyFreeze ? `Comprar (${FREEZE_COIN_COST} moedas)` : 'Moedas insuficientes ou limite atingido'}
            </Text>
          </Pressable>
        </View>

        <View style={[styles.shopCard, { backgroundColor: theme.primarySoft }]}>
          <Text style={{ fontSize: 28 }}>⚗️</Text>
          <Text style={[styles.shopInfo, { color: theme.text }]}>
            Poção de XP em Dobro · estoque: {data.potions}
          </Text>
          <Text style={[styles.shopHint, { color: theme.textMuted }]}>
            Cada tarefa vale o dobro de XP por {POTION_DURATION_MIN} minutos.
          </Text>
          {xpBoostActive ? (
            <Text style={[styles.boostActiveText, { color: theme.primaryDark }]}>
              ⚗️ XP em dobro ativo agora!
            </Text>
          ) : (
            <View style={styles.potionRow}>
              <Pressable
                style={[styles.buyButton, styles.potionRowButton, { backgroundColor: canBuyPotion ? theme.primary : theme.track }]}
                onPress={handleBuyPotion}
                disabled={!canBuyPotion}
              >
                <Text style={[styles.buyButtonText, { color: theme.onPrimary }]}>
                  {canBuyPotion ? `Comprar (${POTION_COIN_COST} moedas)` : 'Moedas insuficientes'}
                </Text>
              </Pressable>
              <Pressable
                style={[styles.buyButton, styles.potionRowButton, { backgroundColor: canUsePotion ? theme.primary : theme.track }]}
                onPress={handleUsePotion}
                disabled={!canUsePotion}
              >
                <Text style={[styles.buyButtonText, { color: theme.onPrimary }]}>
                  {canUsePotion ? 'Usar' : 'Sem poção'}
                </Text>
              </Pressable>
            </View>
          )}
        </View>

        <Text style={[styles.section, { color: theme.textMuted }]}>Ofensiva</Text>
        <View style={[styles.shopCard, { backgroundColor: theme.cardAlt, borderColor: theme.border, borderWidth: 2 }]}>
          <Text style={{ fontSize: 28 }}>🔥</Text>
          <Text style={[styles.shopInfo, { color: theme.text }]}>Ofensiva atual: {streak}</Text>
          <Text style={[styles.shopHint, { color: theme.textMuted }]}>
            Complete todas as metas do dia para manter a chama acesa.
          </Text>
        </View>

        <Text style={[styles.section, { color: theme.textMuted }]}>Futuros Itens / Rank</Text>
        <View style={[styles.shopCard, { backgroundColor: theme.cardAlt, borderColor: theme.border, borderWidth: 2 }]}>
          <Text style={{ fontSize: 28 }}>🏆</Text>
          <Text style={[styles.shopInfo, { color: theme.text }]}>Em breve</Text>
          <Text style={[styles.shopHint, { color: theme.textMuted }]}>
            Novos itens e recompensas de rank chegarão aqui.
          </Text>
        </View>
      </ScrollView>
    </Reanimated.View>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  scroll: {
    padding: 20,
    paddingBottom: 120,
    gap: 12,
    flexGrow: 1,
  },
  title: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 26,
    textAlign: 'center',
    marginTop: 56,
    marginBottom: 4,
  },
  coinBalanceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    borderRadius: 16,
    padding: 14,
  },
  coinBalanceText: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 18,
  },
  section: {
    fontFamily: 'Inter-Bold',
    fontSize: 13,
    marginTop: 6,
  },
  shopCard: {
    borderRadius: 16,
    padding: 14,
    gap: 4,
  },
  shopInfo: { fontFamily: 'Inter-Bold', fontSize: 14 },
  shopHint: {
    fontFamily: 'Inter-Regular',
    fontSize: 12,
    lineHeight: 16,
  },
  buyButton: {
    borderRadius: 14,
    paddingVertical: 14,
    alignItems: 'center',
  },
  buyButtonText: { fontFamily: 'Inter-Bold', fontSize: 15 },
  boostActiveText: {
    fontFamily: 'Inter-ExtraBold',
    fontSize: 14,
    marginTop: 4,
  },
  potionRow: {
    flexDirection: 'row',
    gap: 8,
    marginTop: 4,
  },
  potionRowButton: {
    flex: 1,
    marginTop: 4,
  },
});
