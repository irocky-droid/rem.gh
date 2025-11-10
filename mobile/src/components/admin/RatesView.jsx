import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowUpDown } from "lucide-react-native";
import { useTheme } from "@/components/theme";
import RateCard from "@/components/admin/RateCard";
import { useUpdateRate } from "@/hooks/useUpdateRate";

export default function RatesView({ onBack }) {
  const { colors } = useTheme();
  const queryClient = useQueryClient();
  const updateRateMutation = useUpdateRate();

  const { data: rates = [], isLoading: ratesLoading } = useQuery({
    queryKey: ["exchange-rates"],
    queryFn: async () => {
      const response = await fetch("/api/exchange-rates");
      if (!response.ok) throw new Error("Failed to fetch rates");
      const result = await response.json();
      return result.data || [];
    },
  });

  const handleUpdateRate = (rate) => {
    Alert.prompt(
      "Update Rate",
      `Enter new rate for ${rate.from_currency}/${rate.to_currency}:`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Update",
          onPress: (newRate) => {
            if (newRate && !isNaN(parseFloat(newRate))) {
              updateRateMutation.mutate({
                from_currency: rate.from_currency,
                to_currency: rate.to_currency,
                current_rate: parseFloat(newRate),
                fee: rate.fee,
              });
            } else {
              Alert.alert("Error", "Please enter a valid rate");
            }
          },
        },
      ],
      "plain-text",
      String(rate.current_rate)
    );
  };
  
  if (ratesLoading) {
    return (
      <View style={{ alignItems: "center", paddingVertical: 40 }}>
        <ActivityIndicator size="large" color={colors.buttonBg} />
        <Text style={{ fontFamily: "Montserrat_500Medium", fontSize: 16, color: colors.secondary, marginTop: 16 }}>
          Loading rates...
        </Text>
      </View>
    );
  }

  return (
    <View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <TouchableOpacity onPress={onBack} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text style={{ fontFamily: "Montserrat_600SemiBold", fontSize: 18, color: colors.primary }}>
            ← Exchange Rates
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{ flexDirection: "row", alignItems: "center", backgroundColor: colors.positiveChange, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, gap: 8 }}
          onPress={() => queryClient.invalidateQueries({ queryKey: ["exchange-rates"] })}
        >
          <ArrowUpDown size={16} color={colors.buttonText} />
          <Text style={{ fontFamily: "Montserrat_600SemiBold", fontSize: 14, color: colors.buttonText }}>
            Refresh
          </Text>
        </TouchableOpacity>
      </View>

      {rates.map((rate) => (
        <RateCard
          key={`${rate.from_currency}-${rate.to_currency}`}
          rate={rate}
          onUpdateRate={handleUpdateRate}
          isUpdating={updateRateMutation.isLoading && updateRateMutation.variables?.from_currency === rate.from_currency && updateRateMutation.variables?.to_currency === rate.to_currency}
        />
      ))}
    </View>
  );
}
