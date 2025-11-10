import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator } from "react-native";
import { Printer, Eye } from "lucide-react-native";
import { useTheme } from "@/components/theme";
import { getStatusColor } from "@/utils/adminUtils";

export default function TransactionCard({ transaction, onPrintReceipt, isPrinting }) {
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
            numberOfLines={1}
          >
            {transaction.reference}
          </Text>
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 12,
              color: colors.secondary,
            }}
          >
            {new Date(transaction.created_at).toLocaleDateString()}
          </Text>
        </View>

        <View
          style={{
            paddingHorizontal: 12,
            paddingVertical: 4,
            backgroundColor: `${getStatusColor(transaction.status, colors)}15`,
            borderRadius: 12,
          }}
        >
          <Text
            style={{
              fontFamily: "Montserrat_500Medium",
              fontSize: 12,
              color: getStatusColor(transaction.status, colors),
              textTransform: "capitalize",
            }}
          >
            {transaction.status}
          </Text>
        </View>
      </View>

      <View style={{ marginBottom: 12 }}>
        <Text
          style={{
            fontFamily: "Montserrat_500Medium",
            fontSize: 14,
            color: colors.primary,
          }}
        >
          {transaction.sender_name} → {transaction.recipient_name}
        </Text>
        <Text
          style={{
            fontFamily: "Montserrat_700Bold",
            fontSize: 16,
            color: colors.primary,
            marginTop: 4,
          }}
        >
          {transaction.currency} {transaction.amount} →{" "}
          {transaction.destination_currency} {transaction.destination_amount}
        </Text>
      </View>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
        }}
      >
        <Text
          style={{
            fontFamily: "Montserrat_400Regular",
            fontSize: 12,
            color: colors.secondary,
          }}
        >
          Fee: ${transaction.fee}
        </Text>

        <View style={{ flexDirection: "row", gap: 8 }}>
          <TouchableOpacity
            style={{
              padding: 8,
              borderRadius: 8,
              backgroundColor: colors.buttonBg + "20",
            }}
            onPress={() => console.log("View transaction", transaction.id)}
          >
            <Eye size={16} color={colors.buttonBg} />
          </TouchableOpacity>

          <TouchableOpacity
            style={{
              padding: 8,
              borderRadius: 8,
              backgroundColor: colors.positiveChange + "20",
            }}
            onPress={() => onPrintReceipt(transaction)}
            disabled={isPrinting}
          >
            {isPrinting ? (
              <ActivityIndicator size={16} color={colors.positiveChange} />
            ) : (
              <Printer size={16} color={colors.positiveChange} />
            )}
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}
