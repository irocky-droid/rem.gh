import React from "react";
import { View, Text, TouchableOpacity, Dimensions } from "react-native";
import { useTheme } from "@/components/theme";

const { width } = Dimensions.get("window");
const cardWidth = (width - 48) / 2;

export default function AdminCard({ section, onPress }) {
  const { colors, isDark } = useTheme();
  const IconComponent = section.icon;

  return (
    <TouchableOpacity
      style={{
        width: cardWidth,
        backgroundColor: colors.surface,
        borderRadius: 20,
        padding: 20,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: isDark ? "#000" : section.color,
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: isDark ? 0.4 : 0.15,
        shadowRadius: 16,
        elevation: 8,
        transform: [{ translateY: 0 }],
      }}
      onPress={onPress}
      activeOpacity={0.8}
    >
      <View
        style={{
          width: 60,
          height: 60,
          backgroundColor: `${section.color}15`,
          borderRadius: 16,
          justifyContent: "center",
          alignItems: "center",
          marginBottom: 16,
          shadowColor: section.color,
          shadowOffset: { width: 0, height: 4 },
          shadowOpacity: 0.3,
          shadowRadius: 8,
          elevation: 6,
        }}
      >
        <IconComponent size={32} color={section.color} />
      </View>
      <Text
        style={{
          fontFamily: "Montserrat_700Bold",
          fontSize: 16,
          color: colors.primary,
          marginBottom: 4,
          lineHeight: 20,
        }}
      >
        {section.title}
      </Text>
      <Text
        style={{
          fontFamily: "Montserrat_400Regular",
          fontSize: 12,
          color: colors.secondary,
          marginBottom: 12,
          lineHeight: 16,
        }}
      >
        {section.description}
      </Text>
      {section.count !== null && (
        <View
          style={{
            backgroundColor: `${section.color}20`,
            paddingHorizontal: 12,
            paddingVertical: 6,
            borderRadius: 12,
            alignSelf: "flex-start",
          }}
        >
          <Text
            style={{
              fontFamily: "Montserrat_600SemiBold",
              fontSize: 12,
              color: section.color,
            }}
          >
            {section.count} items
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
}
