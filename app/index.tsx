import React, { useRef } from "react";
import {
  Animated,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";

interface ActionCardProps {
  icon: string;
  title: string;
  subtitle: string;
  accentColor: string;
  onPress: () => void;
}

function ActionCard({ icon, title, subtitle, accentColor, onPress }: ActionCardProps) {
  const colors = useColors();
  const scale = useRef(new Animated.Value(1)).current;

  const handlePressIn = () => {
    Animated.spring(scale, { toValue: 0.96, useNativeDriver: true, speed: 20 }).start();
  };

  const handlePressOut = () => {
    Animated.spring(scale, { toValue: 1, useNativeDriver: true, speed: 20 }).start();
  };

  return (
    <Animated.View style={{ transform: [{ scale }], flex: 1 }}>
      <Pressable
        onPress={onPress}
        onPressIn={handlePressIn}
        onPressOut={handlePressOut}
        style={[
          styles.card,
          {
            backgroundColor: colors.glass,
            borderColor: `${accentColor}33`,
          },
        ]}
      >
        <View style={[styles.cardIcon, { backgroundColor: `${accentColor}18` }]}>
          <Feather name={icon as any} size={26} color={accentColor} />
        </View>
        <Text style={[styles.cardTitle, { color: colors.foreground }]}>{title}</Text>
        <Text style={[styles.cardSubtitle, { color: colors.mutedForeground }]}>
          {subtitle}
        </Text>
        <View style={[styles.cardArrow, { borderColor: `${accentColor}44` }]}>
          <Feather name="arrow-right" size={14} color={accentColor} />
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function HomeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* Background glow */}
      <View style={styles.bgGlow} pointerEvents="none" />
      <View style={[styles.bgGlow2]} pointerEvents="none" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: topInset + 16 }]}>
        <View style={styles.logoRow}>
          <View style={[styles.logoIcon, { backgroundColor: `${colors.primary}18`, borderColor: `${colors.primary}44` }]}>
            <Feather name="shield" size={20} color={colors.primary} />
          </View>
          <View>
            <Text style={[styles.appName, { color: colors.foreground }]}>DarkHorse AI</Text>
            <Text style={[styles.appTagline, { color: colors.primary }]}>
              Threat Intelligence Engine
            </Text>
          </View>
        </View>
        <Pressable
          style={[styles.alertsBtn, { backgroundColor: `${colors.primary}15`, borderColor: `${colors.primary}33` }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/alerts");
          }}
        >
          <Feather name="bell" size={18} color={colors.primary} />
        </Pressable>
      </View>

      {/* Status banner */}
      <View style={styles.statusBanner}>
        <View style={[styles.statusCard, { backgroundColor: `${colors.primary}12`, borderColor: `${colors.primary}22` }]}>
          <View style={styles.statusDot}>
            <View style={[styles.dotOuter, { backgroundColor: `${colors.primary}33` }]}>
              <View style={[styles.dotInner, { backgroundColor: colors.primary }]} />
            </View>
          </View>
          <Text style={[styles.statusText, { color: colors.primary }]}>
            Protection Active
          </Text>
          <Text style={[styles.statusSub, { color: colors.mutedForeground }]}>
            AI engine online · Real-time scanning
          </Text>
        </View>
      </View>

      {/* Section label */}
      <View style={styles.sectionHeader}>
        <Text style={[styles.sectionLabel, { color: colors.mutedForeground }]}>
          ANALYZE THREATS
        </Text>
      </View>

      {/* Action cards */}
      <View style={styles.cardsRow}>
        <ActionCard
          icon="message-square"
          title="Analyze Message"
          subtitle="Detect phishing & scam messages"
          accentColor={colors.warning}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push({ pathname: "/analyze", params: { type: "message" } });
          }}
        />
        <ActionCard
          icon="link"
          title="Check URL"
          subtitle="Scan for malicious links"
          accentColor={colors.danger}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
            router.push({ pathname: "/analyze", params: { type: "url" } });
          }}
        />
      </View>

      {/* Dashboard CTA */}
      <View style={styles.dashboardSection}>
        <Pressable
          style={[styles.dashBtn, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}
          onPress={() => {
            Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
            router.push("/alerts");
          }}
        >
          <Feather name="activity" size={18} color={colors.primary} />
          <Text style={[styles.dashBtnText, { color: colors.foreground }]}>
            View Alerts Dashboard
          </Text>
          <Feather name="chevron-right" size={16} color={colors.mutedForeground} />
        </Pressable>
      </View>

      {/* Bottom stat strip */}
      <View style={[styles.statsStrip, { paddingBottom: bottomInset + 16 }]}>
        {[
          { label: "Threats Blocked", value: "2.4M", color: colors.danger },
          { label: "URLs Scanned", value: "8.1M", color: colors.warning },
          { label: "Users Protected", value: "312K", color: colors.primary },
        ].map((stat) => (
          <View key={stat.label} style={styles.statItem}>
            <Text style={[styles.statValue, { color: stat.color }]}>{stat.value}</Text>
            <Text style={[styles.statLabel, { color: colors.mutedForeground }]}>
              {stat.label}
            </Text>
          </View>
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  bgGlow: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    backgroundColor: "rgba(34, 197, 94, 0.04)",
    top: -80,
    left: -60,
  },
  bgGlow2: {
    position: "absolute",
    width: 200,
    height: 200,
    borderRadius: 100,
    backgroundColor: "rgba(239, 68, 68, 0.04)",
    bottom: 100,
    right: -40,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 20,
    paddingBottom: 16,
  },
  logoRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  appName: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
    letterSpacing: -0.3,
  },
  appTagline: {
    fontSize: 10,
    fontFamily: "Inter_500Medium",
    letterSpacing: 0.5,
    marginTop: 1,
  },
  alertsBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  statusBanner: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  statusCard: {
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  statusDot: {
    flexShrink: 0,
  },
  dotOuter: {
    width: 20,
    height: 20,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  dotInner: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  statusText: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
    flex: 1,
  },
  statusSub: {
    fontSize: 10,
    fontFamily: "Inter_400Regular",
    flexShrink: 0,
  },
  sectionHeader: {
    paddingHorizontal: 20,
    marginBottom: 12,
  },
  sectionLabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1.5,
  },
  cardsRow: {
    flexDirection: "row",
    gap: 12,
    paddingHorizontal: 20,
    marginBottom: 16,
  },
  card: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 8,
    minHeight: 150,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  cardTitle: {
    fontSize: 14,
    fontFamily: "Inter_700Bold",
    lineHeight: 18,
  },
  cardSubtitle: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    lineHeight: 15,
  },
  cardArrow: {
    alignSelf: "flex-end",
    width: 28,
    height: 28,
    borderRadius: 8,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: "auto",
  },
  dashboardSection: {
    paddingHorizontal: 20,
    marginBottom: 24,
  },
  dashBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    borderRadius: 14,
    borderWidth: 1,
    padding: 14,
  },
  dashBtnText: {
    fontSize: 14,
    fontFamily: "Inter_500Medium",
    flex: 1,
  },
  statsStrip: {
    flexDirection: "row",
    paddingHorizontal: 20,
    paddingTop: 16,
    borderTopWidth: 1,
    borderTopColor: "rgba(30, 41, 59, 0.8)",
    marginTop: "auto",
  },
  statItem: {
    flex: 1,
    alignItems: "center",
    gap: 3,
  },
  statValue: {
    fontSize: 18,
    fontFamily: "Inter_700Bold",
  },
  statLabel: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    letterSpacing: 0.3,
  },
});
