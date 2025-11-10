import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import { Bell, Search, Menu, ArrowLeft } from 'lucide-react-native';
import { useTheme } from './theme';

export default function RemittanceHeader({ 
  title = "Exchange Rates",
  type = 'main', // 'main', 'back'
  onBackPress,
  onMenuPress,
  onNotificationPress,
  onSearchPress,
  hasNotification = false,
  style = {} 
}) {
  const { colors, isDark } = useTheme();

  if (type === 'back') {
    return (
      <View style={[
        {
          backgroundColor: colors.headerBg,
          paddingHorizontal: 16,
          paddingVertical: 16,
          flexDirection: "row",
          alignItems: "center",
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        },
        style
      ]}>
        <TouchableOpacity
          style={{
            marginRight: 16,
            padding: 8,
          }}
          onPress={onBackPress}
        >
          <ArrowLeft size={24} color={colors.iconPrimary} />
        </TouchableOpacity>
        
        <Text
          style={{
            fontFamily: "Montserrat_600SemiBold",
            fontSize: 18,
            color: colors.primary,
            flex: 1,
          }}
        >
          {title}
        </Text>
      </View>
    );
  }

  return (
    <View style={[
      {
        backgroundColor: colors.headerBg,
        paddingHorizontal: 16,
        paddingVertical: 16,
        flexDirection: "row",
        alignItems: "center",
        justifyContent: "space-between",
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      },
      style
    ]}>
      {/* Left side - Menu */}
      <TouchableOpacity
        style={{ padding: 8 }}
        onPress={onMenuPress}
      >
        <Menu size={24} color={colors.iconPrimary} />
      </TouchableOpacity>

      {/* Center - Title */}
      <Text
        style={{
          fontFamily: "Montserrat_600SemiBold",
          fontSize: 18,
          color: colors.primary,
          flex: 1,
          textAlign: "center",
        }}
      >
        {title}
      </Text>

      {/* Right side - Actions */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 8 }}>
        <TouchableOpacity
          style={{ padding: 8 }}
          onPress={onSearchPress}
        >
          <Search size={24} color={colors.iconSecondary} />
        </TouchableOpacity>

        <TouchableOpacity
          style={{ 
            padding: 8,
            position: 'relative',
          }}
          onPress={onNotificationPress}
        >
          <Bell size={24} color={colors.iconSecondary} />
          {hasNotification && (
            <View
              style={{
                position: 'absolute',
                top: 6,
                right: 6,
                width: 8,
                height: 8,
                borderRadius: 4,
                backgroundColor: colors.notificationBg,
              }}
            />
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}