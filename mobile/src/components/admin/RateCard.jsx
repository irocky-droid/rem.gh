import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { Edit3 } from "lucide-react-native";
import { useTheme } from "@/components/theme";

export default function RateCard({ rate, onUpdateRate, isUpdating }) {
  const { colors } = useTheme();

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: 12,
        padding: 16,
        marginVertical: 6,
        borderWidth: 1,
        borderColor: colors.border,
        flexDirection: "row",
        justifyContent: "space-between",
        alignItems: "center",
      }}
    >
      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: "Montserrat_600SemiBold",
            fontSize: 16,
            color: colors.primary,
            marginBottom: 4,
          }}
        >
          {rate.from_currency}/{rate.to_currency}
        </Text>
        <Text
          style={{
            fontFamily: "Montserrat_400Regular",
            fontSize: 12,
            color: colors.secondary,
          }}
        >
          Updated: {new Date(rate.last_updated).toLocaleString()}
        </Text>
      </View>

      <View style={{ alignItems: "flex-end" }}>
        <Text
          style={{
            fontFamily: "Montserrat_700Bold",
            fontSize: 20,
            color: colors.primary,
            marginBottom: 8,
          }}
        >
          {rate.current_rate}
        </Text>

        <TouchableOpacity
          style={{
            padding: 8,
            borderRadius: 8,
            backgroundColor: colors.buttonBg + "20",
          }}
          onPress={() => onUpdateRate(rate)}
          disabled={isUpdating}
        >
          {isUpdating ? (
            <ActivityIndicator size={16} color={colors.buttonBg} />
          ) : (
            <Edit3 size={16} color={colors.buttonBg} />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}
