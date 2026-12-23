import { Modal, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useEffect, useMemo, useState } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import * as Haptics from 'expo-haptics';
import { StatusBar } from 'expo-status-bar';
import { VillageCanvas } from '../components/village/VillageCanvas';
import type { BotSpriteModel } from '../components/village/BotSprite';
import { ComposerBar } from '../components/hud/ComposerBar';
import { ActiveBotsSheet, DailyLogSheet } from '../components/hud/DailyLogSheet';
import { InspectorCard } from '../components/hud/InspectorCard';
import { TopHud } from '../components/hud/TopHud';
import { activeBotCount, useBotStore } from '../state/botStore';
import { colors, fonts } from '../theme/tokens';

export function TownScreen() {
  const insets = useSafeAreaInsets();
  const { width, height } = useWindowDimensions();
  const bots = useBotStore((s) => s.bots);
  const selectedBotId = useBotStore((s) => s.selectedBotId);
  const doneLog = useBotStore((s) => s.doneLog);
  const draft = useBotStore((s) => s.composerDraft);
  const selectBot = useBotStore((s) => s.selectBot);
  const setDraft = useBotStore((s) => s.setComposerDraft);
  const sendMessage = useBotStore((s) => s.sendMessage);
  const markSeenAndSendHome = useBotStore((s) => s.markSeenAndSendHome);
  const sendRandomBotToUser = useBotStore((s) => s.sendRandomBotToUser);
  const tickAmbient = useBotStore((s) => s.tickAmbient);

  const [logOpen, setLogOpen] = useState(false);
  const [activeOpen, setActiveOpen] = useState(false);
  const [newAgentOpen, setNewAgentOpen] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => tickAmbient(), 5200);
    return () => clearInterval(timer);
  }, [tickAmbient]);

  const selected = bots.find((bot) => bot.id === selectedBotId) ?? null;
  const spriteBots: BotSpriteModel[] = useMemo(
    () =>
      bots.map((bot) => ({
        id: bot.id,
        name: bot.name,
        color: bot.color,
        height: bot.height,
        aspect: bot.aspect,
        x: bot.x,
        y: bot.y,
        facing: bot.facing,
        activity: bot.activity,
        selected: bot.id === selectedBotId,
        callout: bot.callout,
        walk: bot.walk,
        working: bot.activity === 'working',
      })),
    [bots, selectedBotId],
  );

  const tabClearance = Math.max(16, insets.bottom + 8) + 62;
  const composerBottom = tabClearance + 10;
  const inspectorTop = insets.top + 46;

  return (
    <View style={styles.root}>
      <StatusBar style="dark" />
      <VillageCanvas
        bots={spriteBots}
        selectedBotId={selectedBotId}
        screenWidth={width}
        screenHeight={height}
        onSelectBot={(id) => {
          if (id) void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          selectBot(id);
        }}
        onNewAgent={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setNewAgentOpen(true);
        }}
        onLongPressYou={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
          sendRandomBotToUser();
        }}
      />
      <TopHud
        topInset={insets.top}
        doneCount={doneLog.length}
        activeCount={activeBotCount(bots)}
        onDonePress={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setLogOpen(true);
        }}
        onActivePress={() => {
          void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
          setActiveOpen(true);
        }}
      />
      {selected ? (
        <InspectorCard
          bot={selected}
          top={inspectorTop}
          onClose={() => selectBot(null)}
          onSendHome={() => markSeenAndSendHome(selected.id)}
        />
      ) : null}
      {selected ? (
        <ComposerBar
          botName={selected.name}
          value={draft}
          bottom={composerBottom}
          onChange={setDraft}
          onSend={() => {
            void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            sendMessage(draft);
          }}
        />
      ) : null}

      <DailyLogSheet visible={logOpen} items={doneLog} onClose={() => setLogOpen(false)} />
      <ActiveBotsSheet
        visible={activeOpen}
        bots={bots}
        onClose={() => setActiveOpen(false)}
        onSelect={(id) => selectBot(id)}
      />

      <Modal visible={newAgentOpen} transparent animationType="fade" onRequestClose={() => setNewAgentOpen(false)}>
        <Pressable style={styles.modalBackdrop} onPress={() => setNewAgentOpen(false)}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add a bot</Text>
            <Text style={styles.modalBody}>Coming soon. This tent will welcome a new villager in a later build.</Text>
            <Pressable style={styles.modalBtn} onPress={() => setNewAgentOpen(false)}>
              <Text style={styles.modalBtnText}>Got it</Text>
            </Pressable>
          </View>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.grass,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(42,28,16,0.35)',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 28,
  },
  modalCard: {
    width: '100%',
    backgroundColor: colors.cream,
    borderRadius: 20,
    padding: 20,
    borderWidth: 1.5,
    borderColor: colors.inspectorBorder,
  },
  modalTitle: {
    fontFamily: fonts.fredokaBold,
    fontSize: 22,
    color: colors.brown,
    marginBottom: 8,
  },
  modalBody: {
    fontFamily: fonts.inter,
    fontSize: 15,
    lineHeight: 22,
    color: colors.brownMuted,
  },
  modalBtn: {
    marginTop: 16,
    alignSelf: 'flex-end',
    backgroundColor: colors.gold,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  modalBtnText: {
    fontFamily: fonts.fredoka,
    color: colors.goldText,
  },
});
