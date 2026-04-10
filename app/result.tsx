import React from "react";
import {
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";
import { useApp, type AnalysisResult } from "@/context/AppContext";
import CircularProgress from "@/components/CircularProgress";
import GlassCard from "@/components/GlassCard";

function HighlightedText({
  text,
  suspiciousWords,
  textColor,
  highlightColor,
}: {
  text: string;
  suspiciousWords: string[];
  textColor: string;
  highlightColor: string;
}) {
  if (suspiciousWords.length === 0) {
    return (
      <Text style={[styles.highlightBase, { color: textColor }]}>{text}</Text>
    );
  }

  const pattern = new RegExp(`(${suspiciousWords.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|")})`, "gi");
  const parts = text.split(pattern);

  return (
    <Text style={[styles.highlightBase, { color: textColor }]}>
      {parts.map((part, i) => {
        const isMatch = suspiciousWords.some((w) => w.toLowerCase() === part.toLowerCase());
        return isMatch ? (
          <Text
            key={i}
            style={[
              styles.highlightMatch,
              { backgroundColor: `${highlightColor}33`, color: highlightColor },
            ]}
          >
            {part}
          </Text>
        ) : (
          <Text key={i}>{part}</Text>
        );
      })}
    </Text>
  );
}

function ReasonRow({
  reason,
  accentColor,
  textColor,
  mutedColor,
}: {
  reason: AnalysisResult["reasons"][0];
  accentColor: string;
  textColor: string;
  mutedColor: string;
}) {
  const iconMap: Record<string, string> = {
    urgency: "clock",
    suspicious_url: "link",
    fact_check: "alert-circle",
    phishing: "fish",
    malware: "cpu",
  };
  return (
    <View style={styles.reasonRow}>
      <View style={[styles.reasonIcon, { backgroundColor: `${accentColor}18` }]}>
        <Feather name={iconMap[reason.type] as any ?? "alert-circle"} size={14} color={accentColor} />
      </View>
      <View style={styles.reasonContent}>
        <Text style={[styles.reasonLabel, { color: textColor }]}>{reason.label}</Text>
        <Text style={[styles.reasonDesc, { color: mutedColor }]}>{reason.description}</Text>
      </View>
    </View>
  );
}

export default function ResultScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { currentResult } = useApp();

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  if (!currentResult) {
    return (
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        <Text style={{ color: colors.foreground, marginTop: 100, textAlign: "center" }}>
          No result available.
        </Text>
      </View>
    );
  }

  const r = currentResult;
  const riskColor =
    r.riskLevel === "safe"
      ? colors.safe
      : r.riskLevel === "warning"
        ? colors.warning
        : colors.danger;

  const threatIcon =
    r.riskLevel === "safe" ? "shield" : r.riskLevel === "warning" ? "alert-triangle" : "alert-octagon";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />

      {/* bg glow */}
      <View style={[styles.bgGlow, { backgroundColor: `${riskColor}05` }]} pointerEvents="none" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: topInset + 8 }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}
        >
          <Feather name="arrow-left" size={18} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>Threat Analysis</Text>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}
          onPress={() => router.push("/alerts")}
        >
          <Feather name="list" size={16} color={colors.foreground} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomInset + 24 }]}
      >
        {/* Risk score hero */}
        <GlassCard
          style={styles.heroCard}
          accentColor={riskColor}
        >
          {/* Threat type badge */}
          <View style={styles.threatBadge}>
            <View style={[styles.threatIconWrap, { backgroundColor: `${riskColor}20` }]}>
              <Feather name={threatIcon as any} size={18} color={riskColor} />
            </View>
            <View style={styles.threatInfo}>
              <Text style={[styles.threatTypeLabel, { color: colors.mutedForeground }]}>
                THREAT TYPE
              </Text>
              <Text style={[styles.threatTypeName, { color: colors.foreground }]}>
                {r.threatType}
              </Text>
            </View>
          </View>

          <View style={[styles.divider, { backgroundColor: `${riskColor}22` }]} />

          {/* Circular progress */}
          <View style={styles.scoreCenter}>
            <CircularProgress score={r.riskScore} riskLevel={r.riskLevel} size={150} />
          </View>

          <View style={[styles.divider, { backgroundColor: `${riskColor}22` }]} />

          {/* Meta row */}
          <View style={styles.metaRow}>
            <View style={styles.metaItem}>
              <Feather name={r.inputType === "url" ? "link" : "message-square"} size={12} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
                {r.inputType === "url" ? "URL Scan" : "Message Scan"}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Feather name="clock" size={12} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
                {new Date(r.timestamp).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
              </Text>
            </View>
            <View style={styles.metaItem}>
              <Feather name="eye" size={12} color={colors.mutedForeground} />
              <Text style={[styles.metaText, { color: colors.mutedForeground }]}>
                {r.suspiciousWords.length} flags
              </Text>
            </View>
          </View>
        </GlassCard>

        {/* Highlighted input */}
        {r.suspiciousWords.length > 0 && (
          <GlassCard style={styles.section} accentColor={riskColor}>
            <View style={styles.sectionHeader}>
              <Feather name="search" size={14} color={riskColor} />
              <Text style={[styles.sectionTitle, { color: riskColor }]}>
                SUSPICIOUS CONTENT
              </Text>
            </View>
            <HighlightedText
              text={r.inputText}
              suspiciousWords={r.suspiciousWords}
              textColor={colors.foreground}
              highlightColor={riskColor}
            />
          </GlassCard>
        )}

        {/* Why section */}
        {r.reasons.length > 0 && (
          <GlassCard style={styles.section} accentColor={riskColor}>
            <View style={styles.sectionHeader}>
              <Feather name="info" size={14} color={colors.warning} />
              <Text style={[styles.sectionTitle, { color: colors.warning }]}>WHY IS THIS DANGEROUS</Text>
            </View>
            <View style={styles.reasonsList}>
              {r.reasons.map((reason, idx) => (
                <ReasonRow
                  key={idx}
                  reason={reason}
                  accentColor={riskColor}
                  textColor={colors.foreground}
                  mutedColor={colors.mutedForeground}
                />
              ))}
            </View>
          </GlassCard>
        )}

        {/* What to do section */}
        {r.actions.length > 0 && (
          <GlassCard style={styles.section} accentColor={riskColor}>
            <View style={styles.sectionHeader}>
              <Feather name="check-circle" size={14} color={colors.primary} />
              <Text style={[styles.sectionTitle, { color: colors.primary }]}>WHAT TO DO</Text>
            </View>
            <View style={styles.actionsList}>
              {r.actions.map((action, idx) => (
                <View key={idx} style={[styles.actionRow, { borderColor: `${colors.primary}22` }]}>
                  <View style={[styles.actionNum, { backgroundColor: `${colors.primary}18` }]}>
                    <Text style={[styles.actionNumText, { color: colors.primary }]}>{idx + 1}</Text>
                  </View>
                  <View style={styles.actionContent}>
                    <Text style={[styles.actionLabel, { color: colors.foreground }]}>{action.label}</Text>
                    <Text style={[styles.actionDesc, { color: colors.mutedForeground }]}>{action.description}</Text>
                  </View>
                </View>
              ))}
            </View>
          </GlassCard>
        )}

        {/* CTA */}
        <View style={styles.ctaRow}>
          <Pressable
            style={[styles.ctaBtn, { backgroundColor: colors.glass, borderColor: colors.glassBorder, flex: 1 }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
              router.replace("/");
            }}
          >
            <Feather name="home" size={16} color={colors.mutedForeground} />
            <Text style={[styles.ctaBtnText, { color: colors.mutedForeground }]}>Home</Text>
          </Pressable>
          <Pressable
            style={[styles.ctaBtn, { backgroundColor: `${colors.primary}18`, borderColor: `${colors.primary}44`, flex: 1 }]}
            onPress={() => {
              Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Medium);
              router.back();
            }}
          >
            <Feather name="zap" size={16} color={colors.primary} />
            <Text style={[styles.ctaBtnText, { color: colors.primary }]}>Scan Again</Text>
          </Pressable>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  bgGlow: {
    position: "absolute",
    width: 300,
    height: 300,
    borderRadius: 150,
    top: 0,
    right: -60,
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingBottom: 12,
  },
  backBtn: {
    width: 38,
    height: 38,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  headerTitle: {
    fontSize: 16,
    fontFamily: "Inter_600SemiBold",
  },
  scrollContent: {
    paddingHorizontal: 16,
    gap: 12,
  },
  heroCard: {
    gap: 16,
    padding: 20,
  },
  threatBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  threatIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 12,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  threatInfo: {
    gap: 3,
  },
  threatTypeLabel: {
    fontSize: 9,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1.5,
  },
  threatTypeName: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
  },
  divider: {
    height: 1,
    marginHorizontal: -4,
  },
  scoreCenter: {
    alignItems: "center",
  },
  metaRow: {
    flexDirection: "row",
    justifyContent: "space-around",
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  metaText: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
  },
  section: {
    gap: 14,
  },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  sectionTitle: {
    fontSize: 10,
    fontFamily: "Inter_700Bold",
    letterSpacing: 1.5,
  },
  highlightBase: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    lineHeight: 20,
  },
  highlightMatch: {
    fontFamily: "Inter_600SemiBold",
    borderRadius: 4,
    paddingHorizontal: 2,
  },
  reasonsList: {
    gap: 12,
  },
  reasonRow: {
    flexDirection: "row",
    gap: 10,
    alignItems: "flex-start",
  },
  reasonIcon: {
    width: 30,
    height: 30,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
    marginTop: 1,
  },
  reasonContent: {
    flex: 1,
    gap: 3,
  },
  reasonLabel: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  reasonDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  actionsList: {
    gap: 10,
  },
  actionRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
    borderTopWidth: 1,
    paddingTop: 10,
  },
  actionNum: {
    width: 26,
    height: 26,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  actionNumText: {
    fontSize: 12,
    fontFamily: "Inter_700Bold",
  },
  actionContent: {
    flex: 1,
    gap: 3,
  },
  actionLabel: {
    fontSize: 13,
    fontFamily: "Inter_600SemiBold",
  },
  actionDesc: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
  },
  ctaRow: {
    flexDirection: "row",
    gap: 10,
    marginTop: 4,
  },
  ctaBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: 14,
  },
  ctaBtnText: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
});
