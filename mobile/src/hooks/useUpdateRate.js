import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Alert } from "react-native";

export const useUpdateRate = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (rateData) => {
      const response = await fetch("/api/exchange-rates", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rateData),
      });
      if (!response.ok) {
        throw new Error("Failed to update rate");
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["exchange-rates"] });
      Alert.alert("Success", "Exchange rate updated");
    },
    onError: () => {
      Alert.alert("Error", "Failed to update exchange rate");
    },
  });
};
