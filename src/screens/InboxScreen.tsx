import { Image, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import * as Haptics from 'expo-haptics';
import { SPRITES } from '../data/demoBots';
import { useBotStore } from '../state/botStore';
import { colors, fonts } from '../theme/tokens';

export function InboxScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const inbox = useBotStore((s) => s.inbox);
  const bots = useBotStore((s) => s.bots);
  const selectBot = useBotStore((s) => s.selectBot);
  const dismissInboxItem = useBotStore((s) => s.dismissInboxItem);
  const markSeenAndSendHome = useBotStore((s) => s.markSeenAndSendHome);

  return (
    <View style={[styles.root, { paddingTop: insets.top + 12 }]}>
      <Text style={styles.kicker}>Waiting on you</Text>
      <Text style={styles.title}>Inbox</Text>
      <Text style={styles.sub}>Approvals and finished work from the village.</Text>
      <ScrollView contentContainerStyle={[styles.list, { paddingBottom: insets.bottom + 110 }]}>
        {inbox.length === 0 ? (
          <View style={styles.empty}>
            <Text style={styles.emptyTitle}>All caught up</Text>
            <Text style={styles.emptyBody}>No villagers are waiting on you right now.</Text>
          </View>
        ) : (
          inbox.map((item) => {
            const bot = bots.find((entry) => entry.id === item.botId);
            return (
              <View key={item.id} style={styles.card}>
                <Pressable
                  style={styles.cardMain}
                  onPress={() => {
                    void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                    selectBot(item.botId);
                    router.replace('/');
                  }}
                >
                  <Image source={SPRITES[item.botId]} style={styles.avatar} resizeMode="contain" />
                  <View style={styles.copy}>
                    <Text style={styles.cardTitle}>{item.title}</Text>
                    <Text style={styles.cardBody}>{item.body}</Text>
                    <Text style={styles.meta}>
                      {bot?.name} · {item.kind === 'done' ? 'finished' : 'needs you'}
                    </Text>
                  </View>
                </Pressable>
                <View style={styles.actions}>
                  <Pressable
                    style={styles.secondary}
                    onPress={() => {
                      dismissInboxItem(item.id);
                    }}
                  >
                    <Text style={styles.secondaryText}>Dismiss</Text>
                  </Pressable>
                  <Pressable
                    style={styles.primary}
                    onPress={() => {
                      markSeenAndSendHome(item.botId);
                    }}
                  >
                    <Text style={styles.primaryText}>Send home</Text>
                  </Pressable>
                </View>
              </View>
            );
          })
        )}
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
  },
  sub: {
    fontFamily: fonts.inter,
    color: colors.brownMuted,
    fontSize: 14,
    marginTop: 4,
    marginBottom: 16,
  },
  list: {
    gap: 12,
  },
  empty: {
    backgroundColor: colors.cream,
    borderRadius: 18,
    padding: 20,
    borderWidth: 1,
    borderColor: colors.inspectorBorder,
  },
  emptyTitle: {
    fontFamily: fonts.fredoka,
    fontSize: 18,
    color: colors.brown,
  },
  emptyBody: {
    fontFamily: fonts.inter,
    fontSize: 14,
    color: colors.brownMuted,
    marginTop: 6,
  },
  card: {
    backgroundColor: colors.cream,
    borderRadius: 18,
    padding: 12,
    borderWidth: 1.5,
    borderColor: colors.inspectorBorder,
  },
  cardMain: {
    flexDirection: 'row',
    gap: 12,
  },
  avatar: {
    width: 42,
    height: 48,
  },
  copy: {
    flex: 1,
  },
  cardTitle: {
    fontFamily: fonts.fredoka,
    fontSize: 16,
    color: colors.brownDeep,
  },
  cardBody: {
    fontFamily: fonts.inter,
    fontSize: 13,
    color: colors.brownMuted,
    marginTop: 3,
  },
  meta: {
    fontFamily: fonts.fredokaMedium,
    fontSize: 12,
    color: colors.tanText,
    marginTop: 6,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 8,
    marginTop: 10,
  },
  secondary: {
    height: 32,
    borderRadius: 16,
    paddingHorizontal: 12,
    justifyContent: 'center',
    backgroundColor: colors.tanPill,
  },
  secondaryText: {
    fontFamily: fonts.fredoka,
    color: colors.tanText,
    fontSize: 13,
  },
  primary: {
    height: 32,
    borderRadius: 16,
    paddingHorizontal: 12,
    justifyContent: 'center',
    backgroundColor: colors.tealTop,
  },
  primaryText: {
    fontFamily: fonts.fredoka,
    color: colors.white,
    fontSize: 13,
  },
});
