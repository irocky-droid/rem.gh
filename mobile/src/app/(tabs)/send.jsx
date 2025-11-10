import React, { useState, useRef } from "react";
import {
  View,
  ScrollView,
  Text,
  TouchableOpacity,
  TextInput,
  Alert,
  ActivityIndicator,
  Animated,
  Platform,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  ArrowRight,
  Users,
  CreditCard,
  Calculator,
  Check,
  AlertCircle,
  Clock,
  Send,
  MapPin,
  Phone,
  Mail,
  DollarSign,
  ArrowDownUp,
} from "lucide-react-native";
import { useMutation, useQuery } from "@tanstack/react-query";
import {
  useFonts,
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} from "@expo-google-fonts/montserrat";

import { useTheme } from "../../components/theme";
import RemittanceHeader from "../../components/RemittanceHeader";
import KeyboardAvoidingAnimatedView from "../../components/KeyboardAvoidingAnimatedView";

export default function SendScreen() {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Sender Details
    senderName: "",
    senderEmail: "",
    senderPhone: "",
    
    // Recipient Details
    recipientName: "",
    recipientEmail: "",
    recipientPhone: "",
    
    // Transaction Details
    amount: "",
    fromCurrency: "USD",
    toCurrency: "EUR",
    
    // Notes
    notes: "",
  });

  const [isCalculating, setIsCalculating] = useState(false);
  const [calculationResult, setCalculationResult] = useState(null);

  const [fontsLoaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  // Fetch exchange rates for calculation
  const { data: rates = [] } = useQuery({
    queryKey: ["exchange-rates"],
    queryFn: async () => {
      const response = await fetch("/api/exchange-rates");
      if (!response.ok) {
        throw new Error("Failed to fetch rates");
      }
      const result = await response.json();
      return result.data || [];
    },
  });

  // Submit transaction mutation
  const submitTransactionMutation = useMutation({
    mutationFn: async (transactionData) => {
      const response = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(transactionData),
      });
      if (!response.ok) {
        throw new Error("Failed to submit transaction");
      }
      return response.json();
    },
    onSuccess: (data) => {
      Alert.alert(
        "Transaction Submitted",
        `Your transaction has been submitted with reference: ${data.data.reference}`,
        [
          {
            text: "OK",
            onPress: () => {
              // Reset form
              setFormData({
                senderName: "",
                senderEmail: "",
                senderPhone: "",
                recipientName: "",
                recipientEmail: "",
                recipientPhone: "",
                amount: "",
                fromCurrency: "USD",
                toCurrency: "EUR",
                notes: "",
              });
              setCurrentStep(1);
              setCalculationResult(null);
            },
          },
        ]
      );
    },
    onError: () => {
      Alert.alert("Error", "Failed to submit transaction. Please try again.");
    },
  });

  const focusedPadding = 12;
  const paddingAnimation = useRef(
    new Animated.Value(insets.bottom + focusedPadding)
  ).current;

  const animateTo = (value) => {
    Animated.timing(paddingAnimation, {
      toValue: value,
      duration: 200,
      useNativeDriver: false,
    }).start();
  };

  const handleInputFocus = () => {
    if (Platform.OS === 'web') {
      return;
    }
    animateTo(focusedPadding);
  };

  const handleInputBlur = () => {
    if (Platform.OS === 'web') {
      return;
    }
    animateTo(insets.bottom + focusedPadding);
  };

  if (!fontsLoaded) {
    return null;
  }

  const calculateRate = async () => {
    if (!formData.amount || isNaN(parseFloat(formData.amount))) {
      Alert.alert("Error", "Please enter a valid amount");
      return;
    }

    setIsCalculating(true);
    
    // Find the matching rate
    const matchingRate = rates.find(
      (rate) =>
        rate.from_currency === formData.fromCurrency &&
        rate.to_currency === formData.toCurrency
    );

    if (!matchingRate) {
      Alert.alert("Error", "Exchange rate not available for this currency pair");
      setIsCalculating(false);
      return;
    }

    setTimeout(() => {
      const amount = parseFloat(formData.amount);
      const exchangeRate = matchingRate.current_rate;
      const fee = matchingRate.fee || 5.00;
      const totalAmount = amount + fee;
      const destinationAmount = amount * exchangeRate;

      setCalculationResult({
        amount,
        exchangeRate,
        fee,
        totalAmount,
        destinationAmount,
        fromCurrency: formData.fromCurrency,
        toCurrency: formData.toCurrency,
      });
      setIsCalculating(false);
    }, 1000);
  };

  const submitTransaction = () => {
    if (!calculationResult) {
      Alert.alert("Error", "Please calculate the rate first");
      return;
    }

    const transactionData = {
      sender_name: formData.senderName,
      sender_email: formData.senderEmail,
      sender_phone: formData.senderPhone,
      recipient_name: formData.recipientName,
      recipient_email: formData.recipientEmail,
      recipient_phone: formData.recipientPhone,
      amount: calculationResult.amount,
      currency: calculationResult.fromCurrency,
      destination_amount: calculationResult.destinationAmount,
      destination_currency: calculationResult.toCurrency,
      exchange_rate: calculationResult.exchangeRate,
      fee: calculationResult.fee,
      total_amount: calculationResult.totalAmount,
      notes: formData.notes,
    };

    submitTransactionMutation.mutate(transactionData);
  };

  const validateStep = (step) => {
    switch (step) {
      case 1:
        return formData.senderName && formData.senderEmail && formData.senderPhone;
      case 2:
        return formData.recipientName && formData.recipientEmail && formData.recipientPhone;
      case 3:
        return formData.amount && formData.fromCurrency && formData.toCurrency;
      case 4:
        return calculationResult !== null;
      default:
        return false;
    }
  };

  const StepIndicator = () => (
    <View
      style={{
        flexDirection: "row",
        justifyContent: "center",
        alignItems: "center",
        paddingHorizontal: 16,
        marginBottom: 24,
      }}
    >
      {[1, 2, 3, 4].map((step, index) => (
        <React.Fragment key={step}>
          <View
            style={{
              width: 32,
              height: 32,
              borderRadius: 16,
              backgroundColor:
                currentStep >= step ? colors.buttonBg : colors.surface,
              borderWidth: 2,
              borderColor:
                currentStep >= step ? colors.buttonBg : colors.border,
              justifyContent: "center",
              alignItems: "center",
            }}
          >
            {currentStep > step ? (
              <Check size={16} color={colors.buttonText} />
            ) : (
              <Text
                style={{
                  fontFamily: "Montserrat_600SemiBold",
                  fontSize: 14,
                  color:
                    currentStep >= step ? colors.buttonText : colors.secondary,
                }}
              >
                {step}
              </Text>
            )}
          </View>
          {index < 3 && (
            <View
              style={{
                width: 40,
                height: 2,
                backgroundColor:
                  currentStep > step ? colors.buttonBg : colors.border,
                marginHorizontal: 8,
              }}
            />
          )}
        </React.Fragment>
      ))}
    </View>
  );

  const InputField = ({
    label,
    value,
    onChangeText,
    placeholder,
    keyboardType = "default",
    icon: Icon,
    required = false,
  }) => (
    <View style={{ marginBottom: 16 }}>
      <Text
        style={{
          fontFamily: "Montserrat_600SemiBold",
          fontSize: 14,
          color: colors.primary,
          marginBottom: 8,
        }}
      >
        {label} {required && <Text style={{ color: colors.negativeChange }}>*</Text>}
      </Text>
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
        {Icon && <Icon size={20} color={colors.iconSecondary} />}
        <TextInput
          style={{
            flex: 1,
            paddingVertical: 12,
            paddingHorizontal: Icon ? 12 : 0,
            fontFamily: "Montserrat_400Regular",
            fontSize: 16,
            color: colors.primary,
          }}
          placeholder={placeholder}
          placeholderTextColor={colors.placeholder}
          value={value}
          onChangeText={onChangeText}
          keyboardType={keyboardType}
          onFocus={handleInputFocus}
          onBlur={handleInputBlur}
        />
      </View>
    </View>
  );

  const CurrencySelector = ({ label, value, onSelect, currencies }) => (
    <View style={{ flex: 1 }}>
      <Text
        style={{
          fontFamily: "Montserrat_600SemiBold",
          fontSize: 14,
          color: colors.primary,
          marginBottom: 8,
        }}
      >
        {label}
      </Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false}>
        {currencies.map((currency) => (
          <TouchableOpacity
            key={currency}
            style={{
              paddingHorizontal: 16,
              paddingVertical: 10,
              marginRight: 8,
              borderRadius: 20,
              backgroundColor: value === currency ? colors.buttonBg : colors.surface,
              borderWidth: 1,
              borderColor: value === currency ? colors.buttonBg : colors.border,
            }}
            onPress={() => onSelect(currency)}
          >
            <Text
              style={{
                fontFamily: "Montserrat_600SemiBold",
                fontSize: 14,
                color: value === currency ? colors.buttonText : colors.primary,
              }}
            >
              {currency}
            </Text>
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );

  const renderStep = () => {
    switch (currentStep) {
      case 1:
        return (
          <View>
            <View
              style={{
                alignItems: "center",
                marginBottom: 32,
              }}
            >
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  backgroundColor: colors.buttonBg + "15",
                  justifyContent: "center",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <Users size={40} color={colors.buttonBg} />
              </View>
              <Text
                style={{
                  fontFamily: "Montserrat_700Bold",
                  fontSize: 22,
                  color: colors.primary,
                  marginBottom: 8,
                }}
              >
                Sender Details
              </Text>
              <Text
                style={{
                  fontFamily: "Montserrat_400Regular",
                  fontSize: 14,
                  color: colors.secondary,
                  textAlign: "center",
                }}
              >
                Enter the sender's information
              </Text>
            </View>

            <InputField
              label="Full Name"
              value={formData.senderName}
              onChangeText={(text) =>
                setFormData({ ...formData, senderName: text })
              }
              placeholder="Enter sender's full name"
              icon={Users}
              required
            />
            <InputField
              label="Email Address"
              value={formData.senderEmail}
              onChangeText={(text) =>
                setFormData({ ...formData, senderEmail: text })
              }
              placeholder="Enter sender's email"
              keyboardType="email-address"
              icon={Mail}
              required
            />
            <InputField
              label="Phone Number"
              value={formData.senderPhone}
              onChangeText={(text) =>
                setFormData({ ...formData, senderPhone: text })
              }
              placeholder="Enter sender's phone number"
              keyboardType="phone-pad"
              icon={Phone}
              required
            />
          </View>
        );

      case 2:
        return (
          <View>
            <View
              style={{
                alignItems: "center",
                marginBottom: 32,
              }}
            >
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  backgroundColor: colors.positiveChange + "15",
                  justifyContent: "center",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <MapPin size={40} color={colors.positiveChange} />
              </View>
              <Text
                style={{
                  fontFamily: "Montserrat_700Bold",
                  fontSize: 22,
                  color: colors.primary,
                  marginBottom: 8,
                }}
              >
                Recipient Details
              </Text>
              <Text
                style={{
                  fontFamily: "Montserrat_400Regular",
                  fontSize: 14,
                  color: colors.secondary,
                  textAlign: "center",
                }}
              >
                Enter the recipient's information
              </Text>
            </View>

            <InputField
              label="Full Name"
              value={formData.recipientName}
              onChangeText={(text) =>
                setFormData({ ...formData, recipientName: text })
              }
              placeholder="Enter recipient's full name"
              icon={Users}
              required
            />
            <InputField
              label="Email Address"
              value={formData.recipientEmail}
              onChangeText={(text) =>
                setFormData({ ...formData, recipientEmail: text })
              }
              placeholder="Enter recipient's email"
              keyboardType="email-address"
              icon={Mail}
              required
            />
            <InputField
              label="Phone Number"
              value={formData.recipientPhone}
              onChangeText={(text) =>
                setFormData({ ...formData, recipientPhone: text })
              }
              placeholder="Enter recipient's phone number"
              keyboardType="phone-pad"
              icon={Phone}
              required
            />
          </View>
        );

      case 3:
        const availableCurrencies = [...new Set(rates.flatMap(rate => [rate.from_currency, rate.to_currency]))];
        
        return (
          <View>
            <View
              style={{
                alignItems: "center",
                marginBottom: 32,
              }}
            >
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  backgroundColor: "#F59E0B15",
                  justifyContent: "center",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <Calculator size={40} color="#F59E0B" />
              </View>
              <Text
                style={{
                  fontFamily: "Montserrat_700Bold",
                  fontSize: 22,
                  color: colors.primary,
                  marginBottom: 8,
                }}
              >
                Transaction Details
              </Text>
              <Text
                style={{
                  fontFamily: "Montserrat_400Regular",
                  fontSize: 14,
                  color: colors.secondary,
                  textAlign: "center",
                }}
              >
                Enter the amount and select currencies
              </Text>
            </View>

            <InputField
              label="Amount to Send"
              value={formData.amount}
              onChangeText={(text) =>
                setFormData({ ...formData, amount: text })
              }
              placeholder="0.00"
              keyboardType="numeric"
              icon={DollarSign}
              required
            />

            <View style={{ flexDirection: "row", gap: 16, marginBottom: 16 }}>
              <CurrencySelector
                label="From"
                value={formData.fromCurrency}
                onSelect={(currency) =>
                  setFormData({ ...formData, fromCurrency: currency })
                }
                currencies={availableCurrencies}
              />
              <View style={{ justifyContent: "flex-end", paddingBottom: 10 }}>
                <ArrowDownUp size={24} color={colors.secondary} />
              </View>
              <CurrencySelector
                label="To"
                value={formData.toCurrency}
                onSelect={(currency) =>
                  setFormData({ ...formData, toCurrency: currency })
                }
                currencies={availableCurrencies}
              />
            </View>

            <TouchableOpacity
              style={{
                backgroundColor: colors.buttonBg,
                paddingVertical: 16,
                borderRadius: 12,
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 16,
              }}
              onPress={calculateRate}
              disabled={isCalculating}
            >
              {isCalculating ? (
                <ActivityIndicator size="small" color={colors.buttonText} />
              ) : (
                <>
                  <Calculator size={20} color={colors.buttonText} />
                  <Text
                    style={{
                      fontFamily: "Montserrat_600SemiBold",
                      fontSize: 16,
                      color: colors.buttonText,
                      marginLeft: 8,
                    }}
                  >
                    Calculate Rate
                  </Text>
                </>
              )}
            </TouchableOpacity>

            {calculationResult && (
              <View
                style={{
                  backgroundColor: colors.surface,
                  borderRadius: 12,
                  padding: 16,
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Montserrat_600SemiBold",
                    fontSize: 16,
                    color: colors.primary,
                    marginBottom: 12,
                  }}
                >
                  Rate Calculation
                </Text>
                <View style={{ gap: 8 }}>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={{ fontFamily: "Montserrat_400Regular", fontSize: 14, color: colors.secondary }}>
                      Amount:
                    </Text>
                    <Text style={{ fontFamily: "Montserrat_600SemiBold", fontSize: 14, color: colors.primary }}>
                      {calculationResult.fromCurrency} {calculationResult.amount.toFixed(2)}
                    </Text>
                  </View>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={{ fontFamily: "Montserrat_400Regular", fontSize: 14, color: colors.secondary }}>
                      Exchange Rate:
                    </Text>
                    <Text style={{ fontFamily: "Montserrat_600SemiBold", fontSize: 14, color: colors.primary }}>
                      {calculationResult.exchangeRate}
                    </Text>
                  </View>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={{ fontFamily: "Montserrat_400Regular", fontSize: 14, color: colors.secondary }}>
                      Fee:
                    </Text>
                    <Text style={{ fontFamily: "Montserrat_600SemiBold", fontSize: 14, color: colors.negativeChange }}>
                      ${calculationResult.fee.toFixed(2)}
                    </Text>
                  </View>
                  <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 8 }} />
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={{ fontFamily: "Montserrat_600SemiBold", fontSize: 14, color: colors.primary }}>
                      Total Cost:
                    </Text>
                    <Text style={{ fontFamily: "Montserrat_700Bold", fontSize: 16, color: colors.primary }}>
                      {calculationResult.fromCurrency} {calculationResult.totalAmount.toFixed(2)}
                    </Text>
                  </View>
                  <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                    <Text style={{ fontFamily: "Montserrat_600SemiBold", fontSize: 14, color: colors.primary }}>
                      Recipient Gets:
                    </Text>
                    <Text style={{ fontFamily: "Montserrat_700Bold", fontSize: 16, color: colors.positiveChange }}>
                      {calculationResult.toCurrency} {calculationResult.destinationAmount.toFixed(2)}
                    </Text>
                  </View>
                </View>
              </View>
            )}
          </View>
        );

      case 4:
        return (
          <View>
            <View
              style={{
                alignItems: "center",
                marginBottom: 32,
              }}
            >
              <View
                style={{
                  width: 80,
                  height: 80,
                  borderRadius: 40,
                  backgroundColor: colors.positiveChange + "15",
                  justifyContent: "center",
                  alignItems: "center",
                  marginBottom: 16,
                }}
              >
                <Check size={40} color={colors.positiveChange} />
              </View>
              <Text
                style={{
                  fontFamily: "Montserrat_700Bold",
                  fontSize: 22,
                  color: colors.primary,
                  marginBottom: 8,
                }}
              >
                Review & Confirm
              </Text>
              <Text
                style={{
                  fontFamily: "Montserrat_400Regular",
                  fontSize: 14,
                  color: colors.secondary,
                  textAlign: "center",
                }}
              >
                Review all details before submitting
              </Text>
            </View>

            {/* Transaction Summary */}
            <View
              style={{
                backgroundColor: colors.surface,
                borderRadius: 12,
                padding: 16,
                marginBottom: 16,
                borderWidth: 1,
                borderColor: colors.border,
              }}
            >
              <Text
                style={{
                  fontFamily: "Montserrat_600SemiBold",
                  fontSize: 16,
                  color: colors.primary,
                  marginBottom: 16,
                }}
              >
                Transaction Summary
              </Text>

              <View style={{ gap: 12 }}>
                <View>
                  <Text style={{ fontFamily: "Montserrat_400Regular", fontSize: 12, color: colors.secondary }}>
                    FROM
                  </Text>
                  <Text style={{ fontFamily: "Montserrat_600SemiBold", fontSize: 14, color: colors.primary }}>
                    {formData.senderName}
                  </Text>
                  <Text style={{ fontFamily: "Montserrat_400Regular", fontSize: 12, color: colors.secondary }}>
                    {formData.senderEmail}
                  </Text>
                </View>

                <View>
                  <Text style={{ fontFamily: "Montserrat_400Regular", fontSize: 12, color: colors.secondary }}>
                    TO
                  </Text>
                  <Text style={{ fontFamily: "Montserrat_600SemiBold", fontSize: 14, color: colors.primary }}>
                    {formData.recipientName}
                  </Text>
                  <Text style={{ fontFamily: "Montserrat_400Regular", fontSize: 12, color: colors.secondary }}>
                    {formData.recipientEmail}
                  </Text>
                </View>

                {calculationResult && (
                  <View
                    style={{
                      backgroundColor: colors.buttonBg + "10",
                      padding: 12,
                      borderRadius: 8,
                      marginTop: 8,
                    }}
                  >
                    <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
                      <Text style={{ fontFamily: "Montserrat_500Medium", fontSize: 14, color: colors.primary }}>
                        Amount to Send:
                      </Text>
                      <Text style={{ fontFamily: "Montserrat_700Bold", fontSize: 14, color: colors.primary }}>
                        {calculationResult.fromCurrency} {calculationResult.amount.toFixed(2)}
                      </Text>
                    </View>
                    <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
                      <Text style={{ fontFamily: "Montserrat_500Medium", fontSize: 14, color: colors.primary }}>
                        Fee:
                      </Text>
                      <Text style={{ fontFamily: "Montserrat_600SemiBold", fontSize: 14, color: colors.negativeChange }}>
                        ${calculationResult.fee.toFixed(2)}
                      </Text>
                    </View>
                    <View style={{ height: 1, backgroundColor: colors.border, marginVertical: 8 }} />
                    <View style={{ flexDirection: "row", justifyContent: "space-between", marginBottom: 4 }}>
                      <Text style={{ fontFamily: "Montserrat_600SemiBold", fontSize: 14, color: colors.primary }}>
                        Total Cost:
                      </Text>
                      <Text style={{ fontFamily: "Montserrat_700Bold", fontSize: 16, color: colors.primary }}>
                        {calculationResult.fromCurrency} {calculationResult.totalAmount.toFixed(2)}
                      </Text>
                    </View>
                    <View style={{ flexDirection: "row", justifyContent: "space-between" }}>
                      <Text style={{ fontFamily: "Montserrat_600SemiBold", fontSize: 14, color: colors.primary }}>
                        Recipient Gets:
                      </Text>
                      <Text style={{ fontFamily: "Montserrat_700Bold", fontSize: 16, color: colors.positiveChange }}>
                        {calculationResult.toCurrency} {calculationResult.destinationAmount.toFixed(2)}
                      </Text>
                    </View>
                  </View>
                )}
              </View>
            </View>

            <InputField
              label="Notes (Optional)"
              value={formData.notes}
              onChangeText={(text) =>
                setFormData({ ...formData, notes: text })
              }
              placeholder="Add any additional notes..."
            />

            <TouchableOpacity
              style={{
                backgroundColor: colors.positiveChange,
                paddingVertical: 16,
                borderRadius: 12,
                flexDirection: "row",
                justifyContent: "center",
                alignItems: "center",
                marginTop: 16,
              }}
              onPress={submitTransaction}
              disabled={submitTransactionMutation.isLoading}
            >
              {submitTransactionMutation.isLoading ? (
                <ActivityIndicator size="small" color={colors.buttonText} />
              ) : (
                <>
                  <Send size={20} color={colors.buttonText} />
                  <Text
                    style={{
                      fontFamily: "Montserrat_600SemiBold",
                      fontSize: 16,
                      color: colors.buttonText,
                      marginLeft: 8,
                    }}
                  >
                    Submit Transaction
                  </Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        );

      default:
        return null;
    }
  };

  return (
    <KeyboardAvoidingAnimatedView style={{ flex: 1 }} behavior="padding">
      <View style={{ flex: 1, backgroundColor: colors.background }}>
        <StatusBar style={isDark ? "light" : "dark"} />

        {/* Header */}
        <RemittanceHeader
          title="Send Money"
          type="back"
          style={{
            paddingTop: insets.top,
          }}
        />

        {/* Step Indicator */}
        <StepIndicator />

        {/* Content */}
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{
            paddingHorizontal: 16,
            paddingBottom: 20,
          }}
          showsVerticalScrollIndicator={false}
        >
          {renderStep()}
        </ScrollView>

        {/* Navigation Buttons */}
        <Animated.View
          style={{
            paddingHorizontal: 16,
            paddingBottom: paddingAnimation,
            backgroundColor: colors.background,
            borderTopWidth: 1,
            borderTopColor: colors.border,
            paddingTop: 16,
          }}
        >
          <View style={{ flexDirection: "row", gap: 12 }}>
            {currentStep > 1 && (
              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: colors.surface,
                  paddingVertical: 16,
                  borderRadius: 12,
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: colors.border,
                }}
                onPress={() => setCurrentStep(currentStep - 1)}
              >
                <Text
                  style={{
                    fontFamily: "Montserrat_600SemiBold",
                    fontSize: 16,
                    color: colors.primary,
                  }}
                >
                  Back
                </Text>
              </TouchableOpacity>
            )}

            {currentStep < 4 && (
              <TouchableOpacity
                style={{
                  flex: 1,
                  backgroundColor: validateStep(currentStep)
                    ? colors.buttonBg
                    : colors.surface,
                  paddingVertical: 16,
                  borderRadius: 12,
                  flexDirection: "row",
                  justifyContent: "center",
                  alignItems: "center",
                  borderWidth: 1,
                  borderColor: validateStep(currentStep)
                    ? colors.buttonBg
                    : colors.border,
                }}
                onPress={() => {
                  if (validateStep(currentStep)) {
                    setCurrentStep(currentStep + 1);
                  }
                }}
                disabled={!validateStep(currentStep)}
              >
                <Text
                  style={{
                    fontFamily: "Montserrat_600SemiBold",
                    fontSize: 16,
                    color: validateStep(currentStep)
                      ? colors.buttonText
                      : colors.secondary,
                    marginRight: 8,
                  }}
                >
                  Continue
                </Text>
                <ArrowRight
                  size={20}
                  color={
                    validateStep(currentStep) ? colors.buttonText : colors.secondary
                  }
                />
              </TouchableOpacity>
            )}
          </View>
        </Animated.View>
      </View>
    </KeyboardAvoidingAnimatedView>
  );
}