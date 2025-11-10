import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Cog } from "lucide-react-native";
import { useTheme } from "@/components/theme";

export default function SettingsView({ onBack }) {
  const { colors } = useTheme();

  return (
    <View>
      <TouchableOpacity onPress={onBack} style={{ flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 32 }}>
        <Text style={{ fontFamily: "Montserrat_600SemiBold", fontSize: 18, color: colors.primary }}>
          ← System Settings
        </Text>
      </TouchableOpacity>
      <View style={{ alignItems: "center", paddingVertical: 60 }}>
        <Cog size={64} color={colors.secondary} />
        <Text style={{ fontFamily: "Montserrat_600SemiBold", fontSize: 18, color: colors.primary, marginTop: 16, marginBottom: 8 }}>
          System Settings
        </Text>
        <Text style={{ fontFamily: "Montserrat_400Regular", fontSize: 14, color: colors.secondary, textAlign: "center" }}>
          Configure app settings and preferences
        </Text>
      </View>
    </View>
  );
}
