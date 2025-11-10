import { useColorScheme } from 'react-native';

export const useTheme = () => {
  const colorScheme = useColorScheme();
  const isDark = colorScheme === "dark";

  return {
    isDark,
    colors: {
      // Base colors
      background: isDark ? "#000000" : "#F5F7FA",
      surface: isDark ? "#1A1A1A" : "#FFFFFF",
      surfaceElevated: isDark ? "#2A2A2A" : "#FFFFFF",
      
      // Text colors
      primary: isDark ? "#FFFFFF" : "#1A1A1A",
      secondary: isDark ? "#A0A0A0" : "#6B7280",
      tertiary: isDark ? "#707070" : "#9CA3AF",
      placeholder: isDark ? "#555555" : "#D1D5DB",
      
      // Header colors
      headerBg: isDark ? "#000000" : "#FFFFFF",
      
      // Card colors
      cardBg: isDark ? "#1E1E1E" : "#FFFFFF",
      rateCardBg: isDark ? "#1A1A1A" : "#FFFFFF",
      
      // Interactive elements
      border: isDark ? "#2A2A2A" : "#E5E7EB",
      inputBorder: isDark ? "#404040" : "#D1D5DB",
      buttonBg: isDark ? "#2563EB" : "#2563EB",
      buttonText: "#FFFFFF",
      
      // Rate specific colors
      positiveChange: "#10B981",
      negativeChange: "#EF4444",
      neutralChange: "#6B7280",
      
      // Alert colors
      alertBg: isDark ? "#1E293B" : "#EFF6FF",
      alertBorder: isDark ? "#334155" : "#DBEAFE",
      alertAccent: "#2563EB",
      
      // Icon colors
      iconPrimary: isDark ? "#FFFFFF" : "#374151",
      iconSecondary: isDark ? "#9CA3AF" : "#6B7280",
      
      // Notification
      notificationBg: isDark ? "#DC2626" : "#EF4444",
    }
  };
};