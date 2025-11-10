import { Tabs } from "expo-router";
import { TrendingUp, Settings, User, CreditCard } from "lucide-react-native";
import { useColorScheme } from "react-native";

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: isDark ? "#1A1A1A" : "#fff",
          borderTopWidth: 1,
          borderColor: isDark ? "#2A2A2A" : "#E5E7EB",
          paddingTop: 4,
        },
        tabBarActiveTintColor: isDark ? "#2563EB" : "#2563EB",
        tabBarInactiveTintColor: isDark ? "#A0A0A0" : "#6B7280",
        tabBarLabelStyle: {
          fontSize: 12,
          fontFamily: "Montserrat_600SemiBold",
        },
      }}
    >
      <Tabs.Screen
        name="rates"
        options={{
          title: "Rates",
          tabBarIcon: ({ color, size }) => (
            <TrendingUp color={color} size={24} />
          ),
        }}
      />
      <Tabs.Screen
        name="send"
        options={{
          title: "Send",
          tabBarIcon: ({ color, size }) => (
            <CreditCard color={color} size={24} />
          ),
        }}
      />
      <Tabs.Screen
        name="admin"
        options={{
          title: "Admin",
          tabBarIcon: ({ color, size }) => <Settings color={color} size={24} />,
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: "Profile",
          tabBarIcon: ({ color, size }) => <User color={color} size={24} />,
        }}
      />
    </Tabs>
  );
}
