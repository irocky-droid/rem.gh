import React from "react";
import { View, Text, TouchableOpacity } from "react-native";
import { Eye, MapPin, Clock } from "lucide-react-native";
import { useTheme } from "@/components/theme";

export default function VisitCard({ visit }) {
  const { colors, isDark } = useTheme();

  return (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: 12,
        padding: 16,
        marginVertical: 6,
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: "#000",
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: isDark ? 0.3 : 0.1,
        shadowRadius: 2,
        elevation: 2,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "flex-start",
          marginBottom: 12,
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
            Admin User #{visit.user_id}
          </Text>
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 12,
              color: colors.secondary,
            }}
          >
            {new Date(visit.login_time).toLocaleString()}
          </Text>
        </View>

        <View
          style={{
            paddingHorizontal: 12,
            paddingVertical: 4,
            backgroundColor: visit.logout_time
              ? `${colors.secondary}15`
              : `${colors.positiveChange}15`,
            borderRadius: 12,
          }}
        >
          <Text
            style={{
              fontFamily: "Montserrat_500Medium",
              fontSize: 12,
              color: visit.logout_time
                ? colors.secondary
                : colors.positiveChange,
            }}
          >
            {visit.logout_time ? "Completed" : "Active"}
          </Text>
        </View>
      </View>

      <View style={{ marginBottom: 12 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 4,
          }}
        >
          <MapPin size={14} color={colors.secondary} />
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 12,
              color: colors.secondary,
              marginLeft: 4,
            }}
          >
            IP: {visit.ip_address}
          </Text>
        </View>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            marginBottom: 4,
          }}
        >
          <Clock size={14} color={colors.secondary} />
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 12,
              color: colors.secondary,
              marginLeft: 4,
            }}
          >
            Duration:{" "}
            {visit.logout_time
              ? `${Math.round(
                  (new Date(visit.logout_time) - new Date(visit.login_time)) /
                    (1000 * 60)
                )} mins`
              : "Ongoing"}
          </Text>
        </View>
        <Text
          style={{
            fontFamily: "Montserrat_500Medium",
            fontSize: 14,
            color: colors.primary,
          }}
        >
          Actions Performed: {visit.actions_performed}
        </Text>
      </View>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "flex-end",
          alignItems: "center",
        }}
      >
        <TouchableOpacity
          style={{
            padding: 8,
            borderRadius: 8,
            backgroundColor: colors.buttonBg + "20",
          }}
          onPress={() => console.log("View visit details", visit.id)}
        >
          <Eye size={16} color={colors.buttonBg} />
        </TouchableOpacity>
      </View>
    </View>
  );
}
