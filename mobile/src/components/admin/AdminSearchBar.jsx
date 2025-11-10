import React from "react";
import { View, TextInput } from "react-native";
import { Search } from "lucide-react-native";
import { useTheme } from "@/components/theme";

export default function AdminSearchBar({ searchQuery, setSearchQuery }) {
  const { colors } = useTheme();

  return (
    <View style={{ paddingHorizontal: 16, marginBottom: 16 }}>
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          backgroundColor: colors.surface,
          borderRadius: 12,
          paddingHorizontal: 12,
          borderWidth: 1,
          borderColor: colors.inputBorder,
        }}
      >
        <Search size={20} color={colors.iconSecondary} />
        <TextInput
          style={{
            flex: 1,
            paddingVertical: 12,
            paddingHorizontal: 12,
            fontFamily: "Montserrat_400Regular",
            fontSize: 16,
            color: colors.primary,
          }}
          placeholder="Search admin functions..."
          placeholderTextColor={colors.placeholder}
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>
    </View>
  );
}
