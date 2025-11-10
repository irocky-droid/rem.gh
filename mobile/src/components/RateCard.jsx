import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { TrendingUp, TrendingDown } from 'lucide-react-native';
import { useTheme } from './theme';

export default function RateCard({ 
  fromCurrency = "USD",
  toCurrency = "GHS",
  rate = "0.00",
  fee = "0.00",
  change = 0,
  changePercent = "0.00",
  onPress,
  style = {}
}) {
  const { colors, isDark } = useTheme();
  
  const isPositive = change > 0;
  const isNegative = change < 0;
  const changeColor = isPositive ? colors.positiveChange : 
                     isNegative ? colors.negativeChange : 
                     colors.neutralChange;

  // Create a simple currency symbol mapping
  const getCurrencySymbol = (currency) => {
    const symbols = {
      USD: '$',
      GHS: '₵',
      INR: '₹',
      KES: 'KSh',
      NGN: '₦',
      PHP: '₱',
      EUR: '€',
      GBP: '£',
      JPY: '¥',
    };
    return symbols[currency] || currency;
  };

  const CurrencyIcon = ({ currency }) => (
    <View
      style={{
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: colors.buttonBg,
        justifyContent: 'center',
        alignItems: 'center',
        shadowColor: colors.buttonBg,
        shadowOffset: { width: 0, height: 4 },
        shadowOpacity: 0.3,
        shadowRadius: 8,
        elevation: 8,
      }}
    >
      <Text
        style={{
          fontFamily: "Montserrat_600SemiBold",
          fontSize: 14,
          color: colors.buttonText,
        }}
      >
        {getCurrencySymbol(currency)}
      </Text>
    </View>
  );

  return (
    <TouchableOpacity
      style={[
        {
          backgroundColor: colors.rateCardBg,
          borderRadius: 16,
          padding: 16,
          marginVertical: 6,
          borderWidth: 1,
          borderColor: colors.border,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: isDark ? 0.3 : 0.1,
          shadowRadius: 4,
          elevation: 3,
        },
        style
      ]}
      onPress={onPress}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Left side - Currency info */}
        <View style={{ flexDirection: 'row', alignItems: 'center', flex: 1 }}>
          <CurrencyIcon currency={toCurrency} />
          
          <View style={{ marginLeft: 12, flex: 1 }}>
            <View style={{ flexDirection: 'row', alignItems: 'baseline' }}>
              <Text
                style={{
                  fontFamily: "Montserrat_600SemiBold",
                  fontSize: 16,
                  color: colors.primary,
                }}
              >
                {fromCurrency}
              </Text>
              <Text
                style={{
                  fontFamily: "Montserrat_400Regular",
                  fontSize: 16,
                  color: colors.secondary,
                  marginHorizontal: 4,
                }}
              >
                /
              </Text>
              <Text
                style={{
                  fontFamily: "Montserrat_600SemiBold",
                  fontSize: 16,
                  color: colors.primary,
                }}
              >
                {toCurrency}
              </Text>
            </View>
            
            <Text
              style={{
                fontFamily: "Montserrat_400Regular",
                fontSize: 12,
                color: colors.secondary,
                marginTop: 2,
              }}
            >
              Fee: {getCurrencySymbol(fromCurrency)}{fee}
            </Text>
          </View>
        </View>

        {/* Right side - Rate and change */}
        <View style={{ alignItems: 'flex-end' }}>
          <Text
            style={{
              fontFamily: "Montserrat_700Bold",
              fontSize: 18,
              color: colors.primary,
            }}
          >
            {rate}
          </Text>
          
          <View style={{ 
            flexDirection: 'row', 
            alignItems: 'center', 
            marginTop: 4,
            backgroundColor: `${changeColor}15`,
            paddingHorizontal: 8,
            paddingVertical: 2,
            borderRadius: 12,
          }}>
            {isPositive ? (
              <TrendingUp size={12} color={changeColor} />
            ) : isNegative ? (
              <TrendingDown size={12} color={changeColor} />
            ) : null}
            <Text
              style={{
                fontFamily: "Montserrat_500Medium",
                fontSize: 12,
                color: changeColor,
                marginLeft: isPositive || isNegative ? 4 : 0,
              }}
            >
              {isPositive ? '+' : ''}{changePercent}%
            </Text>
          </View>
        </View>
      </View>
    </TouchableOpacity>
  );
}