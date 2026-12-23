import { Pressable, StyleSheet, Text, View } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { usePathname, useRouter } from 'expo-router';
import Svg, { Circle, Path } from 'react-native-svg';
import * as Haptics from 'expo-haptics';
import { colors, fonts } from '../../theme/tokens';

type Props = {
  inboxCount: number;
  bottomInset: number;
};

function TownIcon({ color }: { color: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={24} height={24}>
      <Path d="M3.5 11L12 4l8.5 7v8.5a1.5 1.5 0 01-1.5 1.5h-4v-6h-6v6H5a1.5 1.5 0 01-1.5-1.5z" fill={color} />
    </Svg>
  );
}

function InboxIcon({ color }: { color: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={24} height={24}>
      <Path d="M3.5 13l3-7.5A2 2 0 018.4 4h7.2a2 2 0 011.9 1.5l3 7.5v5a2 2 0 01-2 2H5.5a2 2 0 01-2-2z" fill={color} />
      <Path
        d="M3.5 13h4.8a1.5 1.5 0 011.4 1 3 3 0 005.6 0 1.5 1.5 0 011.4-1h4.8"
        stroke="rgba(0,0,0,0.35)"
        strokeWidth={1.8}
        fill="none"
      />
    </Svg>
  );
}

function SettingsIcon({ color }: { color: string }) {
  return (
    <Svg viewBox="0 0 24 24" width={24} height={24}>
      <Circle cx={12} cy={12} r={3.2} fill="none" stroke={color} strokeWidth={2.6} />
      <Path
        d="M12 2.8l1.6 2.3 2.7-.7.9 2.6 2.7.9-.7 2.7 2.3 1.6-2.3 1.6.7 2.7-2.7.9-.9 2.6-2.7-.7L12 21.2l-1.6-2.3-2.7.7-.9-2.6-2.7-.9.7-2.7L2.5 12l2.3-1.6-.7-2.7 2.7-.9.9-2.6 2.7.7z"
        fill={color}
        opacity={0.95}
      />
      <Circle cx={12} cy={12} r={3.4} fill="#2b1a10" />
    </Svg>
  );
}

export function FloatingTabBar({ inboxCount, bottomInset }: Props) {
  const pathname = usePathname();
  const router = useRouter();
  const tabs = [
    { href: '/', label: 'Town', match: pathname === '/' || pathname === '/index' },
    { href: '/inbox', label: 'Inbox', match: pathname.includes('inbox') },
    { href: '/settings', label: 'Settings', match: pathname.includes('settings') },
  ] as const;

  return (
    <View style={[styles.wrap, { bottom: Math.max(16, bottomInset + 8) }]}>
      <LinearGradient colors={[colors.woodTop, colors.woodBottom]} style={styles.bar}>
        {tabs.map((tab) => {
          const color = tab.match ? colors.gold : colors.tabIdle;
          return (
            <Pressable
              key={tab.href}
              style={styles.tab}
              onPress={() => {
                void Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
                router.replace(tab.href);
              }}
            >
              {tab.label === 'Town' ? <TownIcon color={color} /> : null}
              {tab.label === 'Inbox' ? <InboxIcon color={color} /> : null}
              {tab.label === 'Settings' ? <SettingsIcon color={color} /> : null}
              <Text style={[styles.label, { color }]}>{tab.label}</Text>
              {tab.label === 'Inbox' && inboxCount > 0 ? (
                <View style={styles.badge}>
                  <Text style={styles.badgeText}>{inboxCount}</Text>
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    left: 14,
    right: 14,
    zIndex: 50,
  },
  bar: {
    height: 62,
    borderRadius: 31,
    borderWidth: 2,
    borderColor: colors.woodBorder,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    paddingHorizontal: 10,
    shadowColor: '#000',
    shadowOpacity: 0.35,
    shadowRadius: 20,
    shadowOffset: { width: 0, height: 8 },
  },
  tab: {
    minWidth: 80,
    alignItems: 'center',
    gap: 2,
  },
  label: {
    fontSize: 11,
    fontFamily: fonts.fredokaMedium,
  },
  badge: {
    position: 'absolute',
    top: -5,
    left: '50%',
    marginLeft: 6,
    minWidth: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: colors.badge,
    borderWidth: 2,
    borderColor: colors.woodBottom,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 4,
  },
  badgeText: {
    color: colors.white,
    fontSize: 11,
    fontFamily: fonts.fredokaBold,
  },
});
