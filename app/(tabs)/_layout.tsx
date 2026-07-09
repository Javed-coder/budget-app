import { Tabs } from 'expo-router';
import { COLORS } from '@/lib/constants';

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: COLORS.surface,
          borderTopColor: COLORS.border,
          borderTopWidth: 1,
          height: 60,
          paddingBottom: 8,
        },
        tabBarActiveTintColor: COLORS.accent,
        tabBarInactiveTintColor: COLORS.muted,
        tabBarLabelStyle: { fontSize: 10, fontWeight: '700', letterSpacing: 0.3 },
      }}>
      <Tabs.Screen name="index"      options={{ title: 'Home',      tabBarLabel: 'Home',      tabBarIcon: ({ color }) => <TabIcon icon="🏠" color={color} /> }} />
      <Tabs.Screen name="expenses"   options={{ title: 'Expenses',  tabBarLabel: 'Expenses',  tabBarIcon: ({ color }) => <TabIcon icon="📋" color={color} /> }} />
      <Tabs.Screen name="categories" options={{ title: 'Budget',    tabBarLabel: 'Budget',    tabBarIcon: ({ color }) => <TabIcon icon="📊" color={color} /> }} />
      <Tabs.Screen name="money"      options={{ title: 'Money',     tabBarLabel: 'Money',     tabBarIcon: ({ color }) => <TabIcon icon="💰" color={color} /> }} />
      <Tabs.Screen name="settings"   options={{ title: 'Settings',  tabBarLabel: 'Settings',  tabBarIcon: ({ color }) => <TabIcon icon="⚙️" color={color} /> }} />
    </Tabs>
  );
}

function TabIcon({ icon, color }: { icon: string; color: string }) {
  const { Text } = require('react-native');
  return <Text style={{ fontSize: 20, opacity: color === COLORS.accent ? 1 : 0.5 }}>{icon}</Text>;
}
