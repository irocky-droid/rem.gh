import React, { useState, useEffect } from "react";
import {
  View,
  ScrollView,
  Text,
  TouchableOpacity,
  TextInput,
  RefreshControl,
  Dimensions,
  ActivityIndicator,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  TrendingUp,
  TrendingDown,
  Search,
  Bell,
  ArrowUpDown,
  Clock,
  DollarSign,
  BarChart3,
  Star,
  AlertCircle,
} from "lucide-react-native";
import { useQuery } from "@tanstack/react-query";
import {
  useFonts,
  Montserrat_400Regular,
  Montserrat_500Medium,
  Montserrat_600SemiBold,
  Montserrat_700Bold,
} from "@expo-google-fonts/montserrat";

import { useTheme } from "../../components/theme";
import RemittanceHeader from "../../components/RemittanceHeader";
import RateCard from "../../components/RateCard";

const { width } = Dimensions.get("window");

export default function RatesScreen() {
  const insets = useSafeAreaInsets();
  const { colors, isDark } = useTheme();
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTab, setSelectedTab] = useState("popular");
  const [refreshing, setRefreshing] = useState(false);

  const [fontsLoaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  // Fetch exchange rates
  const { data: rates = [], isLoading, refetch } = useQuery({
    queryKey: ["exchange-rates", searchQuery],
    queryFn: async () => {
      const response = await fetch("/api/exchange-rates");
      if (!response.ok) {
        throw new Error("Failed to fetch rates");
      }
      const result = await response.json();
      return result.data || [];
    },
    refetchInterval: 30000, // Refresh every 30 seconds for real-time rates
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refetch();
    setRefreshing(false);
  };

  if (!fontsLoaded) {
    return null;
  }

  // Filter rates based on search
  const filteredRates = rates.filter(
    (rate) =>
      rate.from_currency.toLowerCase().includes(searchQuery.toLowerCase()) ||
      rate.to_currency.toLowerCase().includes(searchQuery.toLowerCase())
  );

  // Popular currency pairs
  const popularPairs = ["USD/EUR", "USD/GBP", "USD/NGN", "USD/GHS", "EUR/GBP"];
  const popularRates = filteredRates.filter((rate) =>
    popularPairs.includes(`${rate.from_currency}/${rate.to_currency}`)
  );

  const tabs = [
    { id: "popular", title: "Popular", icon: Star },
    { id: "all", title: "All Rates", icon: BarChart3 },
    { id: "trending", title: "Trending", icon: TrendingUp },
  ];

  const getRatesToShow = () => {
    switch (selectedTab) {
      case "popular":
        return popularRates;
      case "trending":
        return filteredRates.filter((rate) => Math.abs(rate.change_percent) > 1);
      default:
        return filteredRates;
    }
  };

  const MarketSummaryCard = () => (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: 20,
        padding: 20,
        marginHorizontal: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: colors.border,
        shadowColor: isDark ? "#000" : "#2563EB",
        shadowOffset: { width: 0, height: 8 },
        shadowOpacity: isDark ? 0.4 : 0.1,
        shadowRadius: 16,
        elevation: 8,
      }}
    >
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 16,
        }}
      >
        <Text
          style={{
            fontFamily: "Montserrat_700Bold",
            fontSize: 18,
            color: colors.primary,
          }}
        >
          Market Summary
        </Text>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: colors.positiveChange + "20",
            paddingHorizontal: 8,
            paddingVertical: 4,
            borderRadius: 12,
          }}
        >
          <Clock size={12} color={colors.positiveChange} />
          <Text
            style={{
              fontFamily: "Montserrat_500Medium",
              fontSize: 10,
              color: colors.positiveChange,
              marginLeft: 4,
            }}
          >
            Live
          </Text>
        </View>
      </View>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
        }}
      >
        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 12,
              color: colors.secondary,
              marginBottom: 4,
            }}
          >
            Active Pairs
          </Text>
          <Text
            style={{
              fontFamily: "Montserrat_700Bold",
              fontSize: 24,
              color: colors.primary,
            }}
          >
            {rates.length}
          </Text>
        </View>

        <View style={{ flex: 1, alignItems: "center" }}>
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 12,
              color: colors.secondary,
              marginBottom: 4,
            }}
          >
            Last Updated
          </Text>
          <Text
            style={{
              fontFamily: "Montserrat_600SemiBold",
              fontSize: 12,
              color: colors.primary,
            }}
          >
            {rates.length > 0
              ? new Date(rates[0]?.last_updated).toLocaleTimeString()
              : "N/A"}
          </Text>
        </View>

        <View style={{ flex: 1, alignItems: "flex-end" }}>
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 12,
              color: colors.secondary,
              marginBottom: 4,
            }}
          >
            Avg Fee
          </Text>
          <Text
            style={{
              fontFamily: "Montserrat_700Bold",
              fontSize: 16,
              color: colors.primary,
            }}
          >
            $
            {rates.length > 0
              ? (
                  rates.reduce((sum, rate) => sum + (rate.fee || 0), 0) /
                  rates.length
                ).toFixed(2)
              : "0.00"}
          </Text>
        </View>
      </View>
    </View>
  );

  const TabSelector = () => (
    <View
      style={{
        flexDirection: "row",
        backgroundColor: colors.surface,
        borderRadius: 16,
        padding: 4,
        marginHorizontal: 16,
        marginBottom: 20,
        borderWidth: 1,
        borderColor: colors.border,
      }}
    >
      {tabs.map((tab) => {
        const IconComponent = tab.icon;
        const isSelected = selectedTab === tab.id;

        return (
          <TouchableOpacity
            key={tab.id}
            style={{
              flex: 1,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "center",
              paddingVertical: 12,
              paddingHorizontal: 16,
              borderRadius: 12,
              backgroundColor: isSelected ? colors.buttonBg : "transparent",
            }}
            onPress={() => setSelectedTab(tab.id)}
            activeOpacity={0.7}
          >
            <IconComponent
              size={16}
              color={isSelected ? colors.buttonText : colors.secondary}
            />
            <Text
              style={{
                fontFamily: "Montserrat_600SemiBold",
                fontSize: 12,
                color: isSelected ? colors.buttonText : colors.secondary,
                marginLeft: 6,
              }}
            >
              {tab.title}
            </Text>
          </TouchableOpacity>
        );
      })}
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Header */}
      <RemittanceHeader
        title="Exchange Rates"
        showNotification
        style={{
          paddingTop: insets.top,
        }}
      />

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 20,
        }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={colors.buttonBg}
            colors={[colors.buttonBg]}
          />
        }
      >
        {/* Market Summary */}
        <MarketSummaryCard />

        {/* Search Bar */}
        <View style={{ paddingHorizontal: 16, marginBottom: 20 }}>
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
              placeholder="Search currency pairs..."
              placeholderTextColor={colors.placeholder}
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
            {searchQuery.length > 0 && (
              <TouchableOpacity onPress={() => setSearchQuery("")}>
                <Text
                  style={{
                    fontFamily: "Montserrat_500Medium",
                    fontSize: 14,
                    color: colors.buttonBg,
                  }}
                >
                  Clear
                </Text>
              </TouchableOpacity>
            )}
          </View>
        </View>

        {/* Tab Selector */}
        <TabSelector />

        {/* Rates List */}
        {isLoading ? (
          <View style={{ alignItems: "center", paddingVertical: 40 }}>
            <ActivityIndicator size="large" color={colors.buttonBg} />
            <Text
              style={{
                fontFamily: "Montserrat_500Medium",
                fontSize: 16,
                color: colors.secondary,
                marginTop: 16,
              }}
            >
              Loading exchange rates...
            </Text>
          </View>
        ) : getRatesToShow().length === 0 ? (
          <View style={{ alignItems: "center", paddingVertical: 60 }}>
            <AlertCircle size={64} color={colors.secondary} />
            <Text
              style={{
                fontFamily: "Montserrat_600SemiBold",
                fontSize: 18,
                color: colors.primary,
                marginTop: 16,
                marginBottom: 8,
              }}
            >
              No rates found
            </Text>
            <Text
              style={{
                fontFamily: "Montserrat_400Regular",
                fontSize: 14,
                color: colors.secondary,
                textAlign: "center",
                paddingHorizontal: 40,
              }}
            >
              {searchQuery
                ? "Try adjusting your search terms"
                : "No exchange rates available at the moment"}
            </Text>
          </View>
        ) : (
          <View style={{ paddingHorizontal: 16 }}>
            {getRatesToShow().map((rate, index) => (
              <RateCard
                key={`${rate.from_currency}-${rate.to_currency}`}
                rate={rate}
                index={index}
              />
            ))}
          </View>
        )}
      </ScrollView>
    </View>
  );
}