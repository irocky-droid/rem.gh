import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar } from "lucide-react-native";
import { useTheme } from "@/components/theme";
import VisitCard from "@/components/admin/VisitCard";

export default function VisitsView({ onBack }) {
  const { colors } = useTheme();
  const queryClient = useQueryClient();

  const { data: visits = [], isLoading: visitsLoading } = useQuery({
    queryKey: ["admin-visits"],
    queryFn: async () => {
      const response = await fetch("/api/admin-visits");
      if (!response.ok) {
        throw new Error("Failed to fetch admin visits");
      }
      const result = await response.json();
      return result.data || [];
    },
  });

  if (visitsLoading) {
    return (
      <View style={{ alignItems: "center", paddingVertical: 40 }}>
        <ActivityIndicator size="large" color={colors.buttonBg} />
        <Text
          style={{
            fontFamily: "Montserrat_500Medium",
            fontSize: 16,
            color: colors.secondary,
            marginTop: 16,
          }}
        >
          Loading visits...
        </Text>
      </View>
    );
  }

  return (
    <View>
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <TouchableOpacity
          onPress={onBack}
          style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
        >
          <Text
            style={{
              fontFamily: "Montserrat_600SemiBold",
              fontSize: 18,
              color: colors.primary,
            }}
          >
            ← Client Visits
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#8B5CF6",
            paddingHorizontal: 16,
            paddingVertical: 8,
            borderRadius: 20,
            gap: 8,
          }}
          onPress={() =>
            queryClient.invalidateQueries({ queryKey: ["admin-visits"] })
          }
        >
          <Calendar size={16} color={colors.buttonText} />
          <Text
            style={{
              fontFamily: "Montserrat_600SemiBold",
              fontSize: 14,
              color: colors.buttonText,
            }}
          >
            Refresh
          </Text>
        </TouchableOpacity>
      </View>

      {visits.length === 0 ? (
        <View style={{ alignItems: "center", paddingVertical: 60 }}>
          <Calendar size={64} color={colors.secondary} />
          <Text
            style={{
              fontFamily: "Montserrat_600SemiBold",
              fontSize: 18,
              color: colors.primary,
              marginTop: 16,
              marginBottom: 8,
            }}
          >
            No Visits Recorded
          </Text>
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 14,
              color: colors.secondary,
              textAlign: "center",
            }}
          >
            Admin visits will appear here when users log in
          </Text>
        </View>
      ) : (
        visits.map((visit) => <VisitCard key={visit.id} visit={visit} />)
      )}
    </View>
  );
}
