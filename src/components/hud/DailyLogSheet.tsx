import type { ReactNode } from 'react';
import { Image, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SPRITES, type BotId } from '../../data/demoBots';
import type { Bot, DoneLogItem } from '../../state/botStore';
import { colors, fonts } from '../../theme/tokens';

type SheetProps = {
  visible: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
};

export function BottomSheet({ visible, title, onClose, children }: SheetProps) {
  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable style={styles.backdrop} onPress={onClose}>
        <Pressable style={styles.sheet} onPress={() => undefined}>
          <View style={styles.handle} />
          <Text style={styles.title}>{title}</Text>
          {children}
        </Pressable>
      </Pressable>
    </Modal>
  );
}

type DailyProps = {
  visible: boolean;
  items: DoneLogItem[];
  onClose: () => void;
};

export function DailyLogSheet({ visible, items, onClose }: DailyProps) {
  return (
    <BottomSheet visible={visible} title="Today’s completed log" onClose={onClose}>
      <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
        {items.map((item) => (
          <View key={item.id} style={styles.row}>
            <Image source={SPRITES[item.botId]} style={styles.avatar} resizeMode="contain" />
            <View style={styles.copy}>
              <Text style={styles.summary}>{item.summary}</Text>
              <Text style={styles.time}>{item.time}</Text>
            </View>
          </View>
        ))}
      </ScrollView>
    </BottomSheet>
  );
}

type ActiveProps = {
  visible: boolean;
  bots: Bot[];
  onClose: () => void;
  onSelect: (id: BotId) => void;
};

export function ActiveBotsSheet({ visible, bots, onClose, onSelect }: ActiveProps) {
  const active = bots.filter((bot) => bot.activity !== 'idle');
  return (
    <BottomSheet visible={visible} title="Active villagers" onClose={onClose}>
      <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
        {active.map((bot) => (
          <Pressable
            key={bot.id}
            style={styles.row}
            onPress={() => {
              onSelect(bot.id);
              onClose();
            }}
          >
            <Image source={SPRITES[bot.id]} style={styles.avatar} resizeMode="contain" />
            <View style={styles.copy}>
              <Text style={styles.summary}>{bot.name}</Text>
              <Text style={styles.time}>
                {bot.task} · {bot.location}
              </Text>
            </View>
          </Pressable>
        ))}
      </ScrollView>
    </BottomSheet>
  );
}

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: 'rgba(42,28,16,0.35)',
    justifyContent: 'flex-end',
  },
  sheet: {
    backgroundColor: colors.creamPage,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 28,
    maxHeight: '72%',
  },
  handle: {
    alignSelf: 'center',
    width: 42,
    height: 5,
    borderRadius: 3,
    backgroundColor: '#d9cbb3',
    marginBottom: 12,
  },
  title: {
    fontFamily: fonts.fredokaBold,
    fontSize: 20,
    color: colors.brown,
    marginBottom: 12,
  },
  list: {
    maxHeight: 420,
  },
  listContent: {
    gap: 10,
    paddingBottom: 12,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    backgroundColor: colors.cream,
    borderRadius: 16,
    padding: 10,
    borderWidth: 1,
    borderColor: colors.inspectorBorder,
  },
  avatar: {
    width: 36,
    height: 40,
  },
  copy: {
    flex: 1,
  },
  summary: {
    fontFamily: fonts.fredoka,
    fontSize: 15,
    color: colors.brownDeep,
  },
  time: {
    fontFamily: fonts.inter,
    fontSize: 12,
    color: colors.brownMuted,
    marginTop: 2,
  },
});
