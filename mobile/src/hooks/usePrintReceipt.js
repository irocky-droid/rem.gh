import { useMutation } from "@tanstack/react-query";
import { Alert } from "react-native";

export const usePrintReceipt = () => {
  return useMutation({
    mutationFn: async ({ transactionId, printMethod }) => {
      const response = await fetch("/api/receipts/print", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          transaction_id: transactionId,
          print_method: printMethod,
        }),
      });
      if (!response.ok) {
        throw new Error("Failed to print receipt");
      }
      return response.json();
    },
    onSuccess: (data, variables) => {
      Alert.alert(
        "Receipt Printed",
        `Receipt printed successfully via ${variables.printMethod.toUpperCase()}`,
        [
          {
            text: "OK",
            onPress: () => {
              console.log("ESC/POS Commands:", data.data.esc_pos_commands);
              console.log(`Print Method: ${variables.printMethod}`);
            },
          },
        ]
      );
    },
    onError: () => {
      Alert.alert("Error", "Failed to print receipt");
    },
  });
};
