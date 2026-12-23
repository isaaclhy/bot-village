import { Slot } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FloatingTabBar } from '../../components/hud/FloatingTabBar';
import { useBotStore } from '../../state/botStore';

export default function TabsLayout() {
  const insets = useSafeAreaInsets();
  const inboxCount = useBotStore((s) => s.inbox.length);

  return (
    <View style={styles.root}>
      <Slot />
      <FloatingTabBar inboxCount={inboxCount} bottomInset={insets.bottom} />
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
