import React, { useState } from "react";
import {
  View,
  ScrollView,
  Text,
  TouchableOpacity,
  Switch,
  Alert,
  ActivityIndicator,
} from "react-native";
import { StatusBar } from "expo-status-bar";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  User,
  Settings,
  Bell,
  Shield,
  Moon,
  Sun,
  HelpCircle,
  FileText,
  LogOut,
  Mail,
  Phone,
  Edit3,
  History,
  CreditCard,
  Lock,
  Globe,
  Smartphone,
  ChevronRight,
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

export default function ProfileScreen() {
  const insets = useSafeAreaInsets();
  const { colors, isDark, toggleTheme } = useTheme();
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [biometricsEnabled, setBiometricsEnabled] = useState(false);

  const [fontsLoaded] = useFonts({
    Montserrat_400Regular,
    Montserrat_500Medium,
    Montserrat_600SemiBold,
    Montserrat_700Bold,
  });

  // Fetch user transaction history for stats
  const { data: transactions = [] } = useQuery({
    queryKey: ["user-transactions"],
    queryFn: async () => {
      // In a real app, this would fetch user-specific transactions
      const response = await fetch("/api/transactions");
      if (!response.ok) {
        throw new Error("Failed to fetch transactions");
      }
      const result = await response.json();
      return result.data || [];
    },
  });

  if (!fontsLoaded) {
    return null;
  }

  // Mock user data - in real app this would come from auth context
  const userData = {
    name: "John Doe",
    email: "john.doe@example.com",
    phone: "+1 (555) 123-4567",
    joinedDate: "January 2024",
    totalTransactions: transactions.length,
    totalSent: transactions.reduce((sum, tx) => sum + (tx.amount || 0), 0),
  };

  const ProfileHeader = () => (
    <View
      style={{
        backgroundColor: colors.surface,
        borderRadius: 20,
        padding: 24,
        marginHorizontal: 16,
        marginBottom: 24,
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
          alignItems: "center",
          marginBottom: 20,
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
            marginRight: 16,
          }}
        >
          <User size={40} color={colors.buttonBg} />
        </View>

        <View style={{ flex: 1 }}>
          <Text
            style={{
              fontFamily: "Montserrat_700Bold",
              fontSize: 20,
              color: colors.primary,
              marginBottom: 4,
            }}
          >
            {userData.name}
          </Text>
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 14,
              color: colors.secondary,
              marginBottom: 2,
            }}
          >
            {userData.email}
          </Text>
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 12,
              color: colors.secondary,
            }}
          >
            Member since {userData.joinedDate}
          </Text>
        </View>

        <TouchableOpacity
          style={{
            padding: 8,
            borderRadius: 8,
            backgroundColor: colors.buttonBg + "20",
          }}
          onPress={() => Alert.alert("Edit Profile", "Profile editing coming soon!")}
        >
          <Edit3 size={20} color={colors.buttonBg} />
        </TouchableOpacity>
      </View>

      {/* Stats */}
      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-around",
          backgroundColor: colors.background,
          borderRadius: 12,
          padding: 16,
        }}
      >
        <View style={{ alignItems: "center" }}>
          <Text
            style={{
              fontFamily: "Montserrat_700Bold",
              fontSize: 20,
              color: colors.primary,
            }}
          >
            {userData.totalTransactions}
          </Text>
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 12,
              color: colors.secondary,
            }}
          >
            Transactions
          </Text>
        </View>

        <View style={{ width: 1, backgroundColor: colors.border }} />

        <View style={{ alignItems: "center" }}>
          <Text
            style={{
              fontFamily: "Montserrat_700Bold",
              fontSize: 20,
              color: colors.primary,
            }}
          >
            ${userData.totalSent.toFixed(0)}
          </Text>
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 12,
              color: colors.secondary,
            }}
          >
            Total Sent
          </Text>
        </View>

        <View style={{ width: 1, backgroundColor: colors.border }} />

        <View style={{ alignItems: "center" }}>
          <View
            style={{
              width: 8,
              height: 8,
              borderRadius: 4,
              backgroundColor: colors.positiveChange,
              marginBottom: 8,
            }}
          />
          <Text
            style={{
              fontFamily: "Montserrat_600SemiBold",
              fontSize: 12,
              color: colors.positiveChange,
            }}
          >
            Verified
          </Text>
        </View>
      </View>
    </View>
  );

  const MenuItem = ({ icon: Icon, title, subtitle, onPress, hasChevron = true, rightElement }) => (
    <TouchableOpacity
      style={{
        flexDirection: "row",
        alignItems: "center",
        backgroundColor: colors.surface,
        paddingVertical: 16,
        paddingHorizontal: 20,
        marginHorizontal: 16,
        marginBottom: 2,
        borderRadius: 12,
        borderWidth: 1,
        borderColor: colors.border,
      }}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: colors.buttonBg + "15",
          justifyContent: "center",
          alignItems: "center",
          marginRight: 16,
        }}
      >
        <Icon size={20} color={colors.buttonBg} />
      </View>

      <View style={{ flex: 1 }}>
        <Text
          style={{
            fontFamily: "Montserrat_600SemiBold",
            fontSize: 16,
            color: colors.primary,
            marginBottom: subtitle ? 2 : 0,
          }}
        >
          {title}
        </Text>
        {subtitle && (
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 12,
              color: colors.secondary,
            }}
          >
            {subtitle}
          </Text>
        )}
      </View>

      {rightElement || (hasChevron && (
        <ChevronRight size={20} color={colors.secondary} />
      ))}
    </TouchableOpacity>
  );

  const SectionHeader = ({ title }) => (
    <Text
      style={{
        fontFamily: "Montserrat_600SemiBold",
        fontSize: 14,
        color: colors.secondary,
        marginHorizontal: 16,
        marginTop: 24,
        marginBottom: 12,
        textTransform: "uppercase",
        letterSpacing: 0.5,
      }}
    >
      {title}
    </Text>
  );

  const ThemeToggle = () => (
    <View
      style={{
        flexDirection: "row",
        alignItems: "center",
        gap: 8,
      }}
    >
      <Sun size={16} color={isDark ? colors.secondary : colors.buttonBg} />
      <Switch
        value={isDark}
        onValueChange={toggleTheme}
        trackColor={{ false: colors.border, true: colors.buttonBg }}
        thumbColor={colors.surface}
      />
      <Moon size={16} color={isDark ? colors.buttonBg : colors.secondary} />
    </View>
  );

  return (
    <View style={{ flex: 1, backgroundColor: colors.background }}>
      <StatusBar style={isDark ? "light" : "dark"} />

      {/* Header */}
      <RemittanceHeader
        title="Profile"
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
      >
        {/* Profile Header */}
        <ProfileHeader />

        {/* Account Section */}
        <SectionHeader title="Account" />
        <View style={{ gap: 2 }}>
          <MenuItem
            icon={Mail}
            title="Email Settings"
            subtitle="Manage email preferences"
            onPress={() => Alert.alert("Email Settings", "Email settings coming soon!")}
          />
          <MenuItem
            icon={Phone}
            title="Phone Number"
            subtitle="Update your phone number"
            onPress={() => Alert.alert("Phone Number", "Phone number update coming soon!")}
          />
          <MenuItem
            icon={History}
            title="Transaction History"
            subtitle="View all your transactions"
            onPress={() => Alert.alert("Transaction History", "Transaction history coming soon!")}
          />
          <MenuItem
            icon={CreditCard}
            title="Payment Methods"
            subtitle="Manage payment options"
            onPress={() => Alert.alert("Payment Methods", "Payment methods coming soon!")}
          />
        </View>

        {/* Security Section */}
        <SectionHeader title="Security" />
        <View style={{ gap: 2 }}>
          <MenuItem
            icon={Lock}
            title="Change Password"
            subtitle="Update your password"
            onPress={() => Alert.alert("Change Password", "Password change coming soon!")}
          />
          <MenuItem
            icon={Shield}
            title="Two-Factor Authentication"
            subtitle="Add extra security to your account"
            onPress={() => Alert.alert("2FA", "Two-factor authentication coming soon!")}
          />
          <MenuItem
            icon={Smartphone}
            title="Biometric Authentication"
            subtitle="Use fingerprint or face ID"
            onPress={() => setBiometricsEnabled(!biometricsEnabled)}
            hasChevron={false}
            rightElement={
              <Switch
                value={biometricsEnabled}
                onValueChange={setBiometricsEnabled}
                trackColor={{ false: colors.border, true: colors.positiveChange }}
                thumbColor={colors.surface}
              />
            }
          />
        </View>

        {/* Preferences Section */}
        <SectionHeader title="Preferences" />
        <View style={{ gap: 2 }}>
          <MenuItem
            icon={isDark ? Moon : Sun}
            title="Theme"
            subtitle={`Switch to ${isDark ? 'light' : 'dark'} mode`}
            onPress={toggleTheme}
            hasChevron={false}
            rightElement={<ThemeToggle />}
          />
          <MenuItem
            icon={Bell}
            title="Notifications"
            subtitle="Manage your notifications"
            onPress={() => setNotificationsEnabled(!notificationsEnabled)}
            hasChevron={false}
            rightElement={
              <Switch
                value={notificationsEnabled}
                onValueChange={setNotificationsEnabled}
                trackColor={{ false: colors.border, true: colors.positiveChange }}
                thumbColor={colors.surface}
              />
            }
          />
          <MenuItem
            icon={Globe}
            title="Language & Region"
            subtitle="English (US)"
            onPress={() => Alert.alert("Language", "Language settings coming soon!")}
          />
        </View>

        {/* Support Section */}
        <SectionHeader title="Support" />
        <View style={{ gap: 2 }}>
          <MenuItem
            icon={HelpCircle}
            title="Help Center"
            subtitle="Get help and support"
            onPress={() => Alert.alert("Help Center", "Help center coming soon!")}
          />
          <MenuItem
            icon={FileText}
            title="Terms & Privacy"
            subtitle="Read our terms and privacy policy"
            onPress={() => Alert.alert("Terms & Privacy", "Legal documents coming soon!")}
          />
          <MenuItem
            icon={Mail}
            title="Contact Support"
            subtitle="Get in touch with our team"
            onPress={() => Alert.alert("Contact Support", "Support contact coming soon!")}
          />
        </View>

        {/* Sign Out */}
        <View style={{ marginTop: 24, marginBottom: 20 }}>
          <TouchableOpacity
            style={{
              backgroundColor: colors.negativeChange + "15",
              paddingVertical: 16,
              borderRadius: 12,
              flexDirection: "row",
              justifyContent: "center",
              alignItems: "center",
              marginHorizontal: 16,
              borderWidth: 1,
              borderColor: colors.negativeChange + "30",
            }}
            onPress={() => {
              Alert.alert(
                "Sign Out",
                "Are you sure you want to sign out?",
                [
                  { text: "Cancel", style: "cancel" },
                  {
                    text: "Sign Out",
                    style: "destructive",
                    onPress: () => Alert.alert("Signed Out", "You have been signed out."),
                  },
                ]
              );
            }}
            activeOpacity={0.7}
          >
            <LogOut size={20} color={colors.negativeChange} />
            <Text
              style={{
                fontFamily: "Montserrat_600SemiBold",
                fontSize: 16,
                color: colors.negativeChange,
                marginLeft: 8,
              }}
            >
              Sign Out
            </Text>
          </TouchableOpacity>
        </View>

        {/* App Version */}
        <View style={{ alignItems: "center", marginBottom: 20 }}>
          <Text
            style={{
              fontFamily: "Montserrat_400Regular",
              fontSize: 12,
              color: colors.secondary,
            }}
          >
            RemittanceApp v1.0.0
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}