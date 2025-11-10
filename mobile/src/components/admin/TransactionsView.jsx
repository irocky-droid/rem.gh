import React from "react";
import { View, Text, TouchableOpacity, ActivityIndicator, Alert } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react-native";
import { useTheme } from "@/components/theme";
import TransactionCard from "@/components/admin/TransactionCard";
import { usePrintReceipt } from "@/hooks/usePrintReceipt";

export default function TransactionsView({ searchQuery, onBack }) {
  const { colors } = useTheme();
  const printReceiptMutation = usePrintReceipt();

  const { data: transactions = [], isLoading: transactionsLoading } = useQuery({
    queryKey: ["transactions", searchQuery],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (searchQuery) params.append("search", searchQuery);
      const response = await fetch(`/api/transactions?${params}`);
      if (!response.ok) throw new Error("Failed to fetch transactions");
      const result = await response.json();
      return result.data || [];
    },
  });

  const handlePrintReceipt = (transaction) => {
    Alert.alert(
      "Print Receipt",
      `Choose printing method for transaction ${transaction.reference}:`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "📱 Bluetooth",
          onPress: () => printReceiptMutation.mutate({ transactionId: transaction.id, printMethod: "bluetooth" }),
        },
        {
          text: "🔌 USB",
          onPress: () => printReceiptMutation.mutate({ transactionId: transaction.id, printMethod: "usb" }),
        },
      ],
    );
  };

  if (transactionsLoading) {
    return (
      <View style={{ alignItems: "center", paddingVertical: 40 }}>
        <ActivityIndicator size="large" color={colors.buttonBg} />
        <Text style={{ fontFamily: "Montserrat_500Medium", fontSize: 16, color: colors.secondary, marginTop: 16 }}>
          Loading transactions...
        </Text>
      </View>
    );
  }

  return (
    <View>
      <View style={{ flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <TouchableOpacity onPress={onBack} style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
          <Text style={{ fontFamily: "Montserrat_600SemiBold", fontSize: 18, color: colors.primary }}>
            ← Recent Transactions
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={{ flexDirection: "row", alignItems: "center", backgroundColor: colors.buttonBg, paddingHorizontal: 16, paddingVertical: 8, borderRadius: 20, gap: 8 }}
          onPress={() => console.log("Add new transaction")}
        >
          <Plus size={16} color={colors.buttonText} />
          <Text style={{ fontFamily: "Montserrat_600SemiBold", fontSize: 14, color: colors.buttonText }}>
            New
          </Text>
        </TouchableOpacity>
      </View>
      {transactions.map((transaction) => (
        <TransactionCard
          key={transaction.id}
          transaction={transaction}
          onPrintReceipt={handlePrintReceipt}
          isPrinting={printReceiptMutation.isLoading && printReceiptMutation.variables?.transactionId === transaction.id}
        />
      ))}
    </View>
  );
}
