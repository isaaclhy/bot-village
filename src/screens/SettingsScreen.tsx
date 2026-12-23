import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { useBotStore } from '../state/botStore';
import { colors, fonts } from '../theme/tokens';

export function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const ambientEnabled = useBotStore((s) => s.ambientEnabled);
  const sendRandomBotToUser = useBotStore((s) => s.sendRandomBotToUser);
  const sendWaitingBotsHome = useBotStore((s) => s.sendWaitingBotsHome);
  const toggleAmbient = useBotStore((s) => s.toggleAmbient);
  const resetDemo = useBotStore((s) => s.resetDemo);
  const bots = useBotStore((s) => s.bots);
  const toggleIdleWorking = () => {
    const target = bots.find((bot) => bot.activity === 'idle' || bot.activity === 'working');
    if (!target) return;
    useBotStore.setState((state) => ({
      bots: state.bots.map((bot) =>
        bot.id === target.id
          ? {
              ...bot,
              activity: bot.activity === 'working' ? 'idle' : 'working',
              statusLabel: bot.activity === 'working' ? 'idle' : 'working',
            }
          : bot,
      ),
    }));
  };

  const tap = (fn: () => void) => {
    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    fn();
  };

  return (
    <View style={[styles.root, { paddingTop: insets.top + 12 }]}>
      <Text style={styles.kicker}>Village desk</Text>
      <Text style={styles.title}>Settings</Text>
      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 110 }]}>
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Backend connection</Text>
          <Text style={styles.cardBody}>Coming soon — read-only demo mode. No API key is stored in this MVP.</Text>
          <View style={styles.fakeField}>
            <Text style={styles.fakeFieldText}>API key placeholder</Text>
          </View>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>Animation demo controls</Text>
          <Text style={styles.cardBody}>
            Use these to watch villagers walk to You, wait, work, and head home. Long-press You on the Town map for the same walk demo.
          </Text>
          <Pressable style={styles.btn} onPress={() => tap(sendRandomBotToUser)}>
            <Text style={styles.btnText}>Send random bot to You</Text>
          </Pressable>
          <Pressable style={styles.btn} onPress={() => tap(sendWaitingBotsHome)}>
            <Text style={styles.btnText}>Send waiting bots home</Text>
          </Pressable>
          <Pressable style={styles.btn} onPress={() => tap(toggleIdleWorking)}>
            <Text style={styles.btnText}>Toggle a bot idle / working</Text>
          </Pressable>
          <Pressable style={styles.btn} onPress={() => tap(toggleAmbient)}>
            <Text style={styles.btnText}>{ambientEnabled ? 'Pause live ambient activity' : 'Resume live ambient activity'}</Text>
          </Pressable>
          <Pressable style={[styles.btn, styles.reset]} onPress={() => tap(resetDemo)}>
            <Text style={styles.btnText}>Reset demo state</Text>
          </Pressable>
        </View>

        <View style={styles.card}>
          <Text style={styles.cardTitle}>App info</Text>
          <Text style={styles.cardBody}>Bot Village MVP v0.1.0</Text>
          <Text style={styles.cardBody}>Expo SDK 58 · React Native · Reanimated</Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.creamPage,
    paddingHorizontal: 18,
  },
  kicker: {
    fontFamily: fonts.fredoka,
    color: colors.brownMuted,
    fontSize: 13,
  },
  title: {
    fontFamily: fonts.fredokaBold,
    color: colors.brown,
    fontSize: 32,
    marginTop: 2,
    marginBottom: 16,
  },
  list: {
    gap: 12,
  },
  card: {
    backgroundColor: colors.cream,
    borderRadius: 18,
    padding: 16,
    borderWidth: 1.5,
    borderColor: colors.inspectorBorder,
    gap: 8,
  },
  cardTitle: {
    fontFamily: fonts.fredoka,
    fontSize: 18,
    color: colors.brown,
  },
  cardBody: {
    fontFamily: fonts.inter,
    fontSize: 14,
    lineHeight: 20,
    color: colors.brownMuted,
  },
  fakeField: {
    marginTop: 4,
    height: 42,
    borderRadius: 12,
    backgroundColor: colors.creamPage,
    borderWidth: 1,
    borderColor: colors.inspectorBorder,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  fakeFieldText: {
    fontFamily: fonts.inter,
    color: colors.brownSoft,
  },
  btn: {
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.tealTop,
    alignItems: 'center',
    justifyContent: 'center',
  },
  reset: {
    backgroundColor: colors.woodTop,
  },
  btnText: {
    fontFamily: fonts.fredoka,
    color: colors.white,
    fontSize: 15,
  },
});
