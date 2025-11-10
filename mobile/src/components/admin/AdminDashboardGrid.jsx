import React from "react";
import { View, Text } from "react-native";
import { CreditCard, BarChart3, Calendar, Cog } from "lucide-react-native";
import { useQuery } from "@tanstack/react-query";
import { useTheme } from "@/components/theme";
import AdminCard from "@/components/admin/AdminCard";

export default function AdminDashboardGrid({ onSectionSelect }) {
  const { colors } = useTheme();

  const { data: transactions = [] } = useQuery({
    queryKey: ["transactions", "all_for_count"],
    queryFn: async () => {
      const response = await fetch(`/api/transactions`);
      if (!response.ok) return [];
      const result = await response.json();
      return result.data || [];
    },
  });

  const { data: rates = [] } = useQuery({
    queryKey: ["exchange-rates"],
    queryFn: async () => {
      const response = await fetch("/api/exchange-rates");
      if (!response.ok) return [];
      const result = await response.json();
      return result.data || [];
    },
  });

  const { data: visits = [] } = useQuery({
    queryKey: ["admin-visits"],
    queryFn: async () => {
      // Mock data for count
      return [{ id: 1 }, { id: 2 }];
    },
  });

  const adminSections = [
    { id: "transactions", title: "Transactions", description: "Manage transfers", icon: CreditCard, color: "#3B82F6", count: transactions.length },
    { id: "rates", title: "Exchange Rates", description: "Update rates", icon: BarChart3, color: "#10B981", count: rates.length },
    { id: "visits", title: "Client Visits", description: "Track user sessions", icon: Calendar, color: "#8B5CF6", count: visits.length },
    { id: "settings", title: "System Settings", description: "App configuration", icon: Cog, color: "#F59E0B", count: null },
  ];

  return (
    <View>
      <View style={{ marginBottom: 24 }}>
        <Text style={{ fontFamily: "Montserrat_700Bold", fontSize: 24, color: colors.primary, marginBottom: 8 }}>
          Welcome, Admin
        </Text>
        <Text style={{ fontFamily: "Montserrat_400Regular", fontSize: 16, color: colors.secondary }}>
          Manage your remittance operations
        </Text>
      </View>
      <View style={{ flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" }}>
        {adminSections.map((section) => (
          <AdminCard key={section.id} section={section} onPress={() => onSectionSelect(section.id)} />
        ))}
      </View>
    </View>
  );
}
