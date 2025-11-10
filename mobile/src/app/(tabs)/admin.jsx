import React, { useState } from "react";
import { View, ScrollView } from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import {
  useFonts,
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} from "@expo-google-fonts/montserrat";

import { useTheme } from "@/components/theme";
import RemittanceHeader from "@/components/RemittanceHeader";
import AdminSearchBar from "@/components/admin/AdminSearchBar";
import AdminDashboardGrid from "@/components/admin/AdminDashboardGrid";
import TransactionsView from "@/components/admin/TransactionsView";
import RatesView from "@/components/admin/RatesView";
import VisitsView from "@/components/admin/VisitsView";
import SettingsView from "@/components/admin/SettingsView";

export default function AdminDashboard() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { colors, isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [activeSection, setActiveSection] = useState(null);

  const [fontsLoaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  if (!fontsLoaded) {
    return null;
  }

  const renderDetailedContent = () => {
    switch (activeSection) {
      case "transactions":
        return <TransactionsView searchQuery={searchQuery} onBack={() => setActiveSection(null)} />;
      case "rates":
        return <RatesView onBack={() => setActiveSection(null)} />;
      case "visits":
        return <VisitsView onBack={() => setActiveSection(null)} />;
      case "settings":
        return <SettingsView onBack={() => setActiveSection(null)} />;
      default:
        return null;
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={isDark ? "light" : "dark"} />

      <RemittanceHeader
        title="Admin Dashboard"
        type="back"
        onBackPress={() => (activeSection ? setActiveSection(null) : router.back())}
        style={{
          paddingTop: insets.top,
        }}
      />

      {!activeSection && <AdminSearchBar searchQuery={searchQuery} setSearchQuery={setSearchQuery} />}

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: insets.bottom + 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        {activeSection ? (
          renderDetailedContent()
        ) : (
          <AdminDashboardGrid onSectionSelect={setActiveSection} />
        )}
      </ScrollView>
    </View>
  );
}
