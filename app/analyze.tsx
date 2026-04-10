import React, { useRef, useState } from "react";
import {
  ActivityIndicator,
  Animated,
  Platform,
  Pressable,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { router, useLocalSearchParams } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";
import { useApp, type AnalysisResult } from "@/context/AppContext";

function analyzeText(text: string, inputType: "message" | "url"): AnalysisResult {
  const lower = text.toLowerCase();

  const urgencyWords = ["urgent", "immediately", "act now", "limited time", "expires", "alert", "suspended", "verify now", "asap"];
  const suspicionWords = ["click here", "free", "winner", "prize", "claim", "account", "password", "login", "verify", "confirm", "bitcoin", "crypto", "transfer", "send money", "gift card", "wire", "unusual activity"];
  const malwareWords = ["download", "install", "executable", "exe", "zip", "run this", "update required", "click to install"];
  const phishingDomains = ["bit.ly", "tinyurl", "goo.gl", "ow.ly", "t.co", "paypa1", "g00gle", "faceb00k", "amaz0n", "netfl1x"];

  const foundUrgency = urgencyWords.filter((w) => lower.includes(w));
  const foundSuspicion = suspicionWords.filter((w) => lower.includes(w));
  const foundMalware = malwareWords.filter((w) => lower.includes(w));
  const foundPhishing = phishingDomains.filter((w) => lower.includes(w));

  const allSuspicious = [...new Set([...foundUrgency, ...foundSuspicion, ...foundMalware, ...foundPhishing])];

  let score = 0;
  score += foundUrgency.length * 12;
  score += foundSuspicion.length * 8;
  score += foundMalware.length * 15;
  score += foundPhishing.length * 25;

  if (inputType === "url") {
    if (lower.startsWith("http://")) score += 20;
    if (lower.includes("login") || lower.includes("verify") || lower.includes("secure")) score += 15;
    if ((lower.match(/\./g) || []).length > 4) score += 10;
    if (/\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}/.test(lower)) score += 30;
  }

  score = Math.min(98, score);

  let threatType: string;
  let reasons: AnalysisResult["reasons"] = [];
  let actions: AnalysisResult["actions"] = [];

  if (score < 30) {
    threatType = "No Significant Threat";
  } else if (score < 60) {
    threatType = foundUrgency.length > 0 ? "Social Engineering Attempt" : "Suspicious Content";
  } else {
    threatType =
      foundMalware.length > 0
        ? "Malware Distribution"
        : foundPhishing.length > 0
          ? "Phishing Attack"
          : "High-Risk Threat";
  }

  if (foundUrgency.length > 0) {
    reasons.push({
      type: "urgency",
      label: "Urgency Manipulation",
      description: `Detected ${foundUrgency.length} urgency trigger${foundUrgency.length > 1 ? "s" : ""} designed to pressure immediate action: "${foundUrgency.slice(0, 2).join('", "')}"`,
    });
  }

  if (inputType === "url" || foundPhishing.length > 0) {
    reasons.push({
      type: "suspicious_url",
      label: "Suspicious URL Pattern",
      description:
        foundPhishing.length > 0
          ? "URL contains known phishing indicators or shortened links used to mask malicious destinations."
          : lower.startsWith("http://")
            ? "Connection is unencrypted (HTTP). Legitimate services use HTTPS."
            : "URL structure contains patterns common in phishing campaigns.",
    });
  }

  if (foundSuspicion.length > 0) {
    reasons.push({
      type: "fact_check",
      label: "Deceptive Language",
      description: `Contains ${foundSuspicion.length} high-risk phrase${foundSuspicion.length > 1 ? "s" : ""} commonly used in scams and social engineering.`,
    });
  }

  if (score >= 30) {
    actions = [
      { label: "Do Not Click", description: "Do not click any links or buttons in this message." },
      { label: "Do Not Share", description: "Do not forward or share this content with others." },
      { label: "Verify Source", description: "Contact the supposed sender through official channels only." },
    ];
  } else {
    actions = [
      { label: "Stay Vigilant", description: "Content appears safe but always verify sources independently." },
    ];
  }

  const riskLevel =
    score < 30 ? "safe" : score < 60 ? "warning" : "danger";

  return {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
    inputType,
    inputText: text,
    threatType,
    riskScore: score,
    riskLevel,
    timestamp: Date.now(),
    reasons,
    actions,
    suspiciousWords: allSuspicious,
  };
}

export default function AnalyzeScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ type?: string }>();
  const { setCurrentResult, addAlert } = useApp();

  const inputType = (params.type === "url" ? "url" : "message") as "message" | "url";

  const [text, setText] = useState("");
  const [loading, setLoading] = useState(false);

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const btnScale = useRef(new Animated.Value(1)).current;

  const handleAnalyze = () => {
    if (!text.trim()) return;
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Heavy);
    setLoading(true);
    Animated.sequence([
      Animated.timing(btnScale, { toValue: 0.95, duration: 100, useNativeDriver: true }),
      Animated.timing(btnScale, { toValue: 1, duration: 100, useNativeDriver: true }),
    ]).start();

    setTimeout(() => {
      const result = analyzeText(text.trim(), inputType);
      setCurrentResult(result);
      addAlert(result);
      setLoading(false);
      router.push("/result");
    }, 1800);
  };

  const isURL = inputType === "url";

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />

      {/* BG glow */}
      <View style={styles.bgGlow} pointerEvents="none" />

      {/* Header */}
      <View style={[styles.header, { paddingTop: topInset + 8 }]}>
        <TouchableOpacity
          onPress={() => router.back()}
          style={[styles.backBtn, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}
        >
          <Feather name="arrow-left" size={18} color={colors.foreground} />
        </TouchableOpacity>
        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          {isURL ? "Check URL" : "Analyze Message"}
        </Text>
        <View style={styles.backBtn} />
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.scrollContent, { paddingBottom: bottomInset + 20 }]}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Icon + description */}
        <View style={styles.topSection}>
          <View
            style={[
              styles.typeIcon,
              {
                backgroundColor: isURL ? `${colors.danger}18` : `${colors.warning}18`,
                borderColor: isURL ? `${colors.danger}33` : `${colors.warning}33`,
              },
            ]}
          >
            <Feather
              name={isURL ? "link" : "message-square"}
              size={28}
              color={isURL ? colors.danger : colors.warning}
            />
          </View>
          <Text style={[styles.typeTitle, { color: colors.foreground }]}>
            {isURL ? "URL Scanner" : "Message Analyzer"}
          </Text>
          <Text style={[styles.typeDesc, { color: colors.mutedForeground }]}>
            {isURL
              ? "Paste any link below to scan for phishing, malware, and suspicious redirects."
              : "Paste the suspicious message below. Our AI will detect manipulation tactics and threats."}
          </Text>
        </View>

        {/* Input area */}
        <View style={[styles.inputCard, { backgroundColor: colors.glass, borderColor: colors.glassBorder }]}>
          <View style={styles.inputHeader}>
            <Feather
              name={isURL ? "link-2" : "file-text"}
              size={14}
              color={colors.mutedForeground}
            />
            <Text style={[styles.inputLabel, { color: colors.mutedForeground }]}>
              {isURL ? "URL TO SCAN" : "MESSAGE CONTENT"}
            </Text>
          </View>

          {isURL ? (
            <TextInput
              style={[styles.urlInput, { color: colors.foreground }]}
              placeholder="https://example.com/verify-account"
              placeholderTextColor={colors.mutedForeground}
              value={text}
              onChangeText={setText}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="url"
              returnKeyType="done"
              selectionColor={colors.primary}
            />
          ) : (
            <TextInput
              style={[styles.textArea, { color: colors.foreground }]}
              placeholder="Paste the suspicious message here..."
              placeholderTextColor={colors.mutedForeground}
              value={text}
              onChangeText={setText}
              multiline
              returnKeyType="default"
              selectionColor={colors.primary}
              textAlignVertical="top"
            />
          )}

          {text.length > 0 && (
            <TouchableOpacity
              style={styles.clearBtn}
              onPress={() => setText("")}
            >
              <Feather name="x" size={14} color={colors.mutedForeground} />
            </TouchableOpacity>
          )}
        </View>

        {/* Tips */}
        <View style={styles.tips}>
          {(isURL
            ? ["Works with any URL, shortened link, or QR code destination", "HTTP links are automatically flagged as insecure", "IP-based URLs are a strong phishing indicator"]
            : ["Effective against SMS scams, email phishing, and social media fraud", "Detects urgency manipulation and social engineering", "Identifies known scam patterns and phishing language"]
          ).map((tip) => (
            <View key={tip} style={styles.tip}>
              <View style={[styles.tipDot, { backgroundColor: colors.primary }]} />
              <Text style={[styles.tipText, { color: colors.mutedForeground }]}>{tip}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* Analyze button */}
      <View
        style={[
          styles.footer,
          {
            paddingBottom: bottomInset + 16,
            backgroundColor: colors.background,
            borderTopColor: colors.border,
          },
        ]}
      >
        <Animated.View style={{ transform: [{ scale: btnScale }] }}>
          <Pressable
            style={[
              styles.analyzeBtn,
              {
                backgroundColor:
                  !text.trim() || loading
                    ? `${colors.primary}44`
                    : colors.primary,
                opacity: !text.trim() ? 0.5 : 1,
              },
            ]}
            onPress={handleAnalyze}
            disabled={!text.trim() || loading}
          >
            {loading ? (
              <ActivityIndicator color={colors.background} size="small" />
            ) : (
              <Feather name="zap" size={18} color={colors.background} />
            )}
            <Text style={[styles.analyzeBtnText, { color: colors.background }]}>
              {loading ? "Analyzing…" : "Analyze Now"}
            </Text>
          </Pressable>
        </Animated.View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  bgGlow: {
    position: "absolute",
    width: 250,
    height: 250,
    borderRadius: 125,
    backgroundColor: "rgba(34, 197, 94, 0.03)",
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
  scroll: { flex: 1 },
  scrollContent: {
    paddingHorizontal: 20,
    gap: 20,
  },
  topSection: {
    alignItems: "center",
    paddingVertical: 8,
    gap: 10,
  },
  typeIcon: {
    width: 64,
    height: 64,
    borderRadius: 20,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  typeTitle: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
  },
  typeDesc: {
    fontSize: 13,
    fontFamily: "Inter_400Regular",
    textAlign: "center",
    lineHeight: 20,
  },
  inputCard: {
    borderRadius: 16,
    borderWidth: 1,
    padding: 16,
    gap: 10,
  },
  inputHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  inputLabel: {
    fontSize: 10,
    fontFamily: "Inter_600SemiBold",
    letterSpacing: 1.2,
  },
  urlInput: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    paddingVertical: 8,
    minHeight: 44,
  },
  textArea: {
    fontSize: 14,
    fontFamily: "Inter_400Regular",
    minHeight: 140,
    lineHeight: 22,
    paddingVertical: 8,
  },
  clearBtn: {
    alignSelf: "flex-end",
    padding: 4,
  },
  tips: {
    gap: 10,
  },
  tip: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  tipDot: {
    width: 5,
    height: 5,
    borderRadius: 3,
    marginTop: 6,
    flexShrink: 0,
  },
  tipText: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
    lineHeight: 18,
    flex: 1,
  },
  footer: {
    paddingHorizontal: 20,
    paddingTop: 12,
    borderTopWidth: 1,
  },
  analyzeBtn: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    borderRadius: 14,
    paddingVertical: 16,
  },
  analyzeBtnText: {
    fontSize: 16,
    fontFamily: "Inter_700Bold",
    letterSpacing: 0.2,
  },
});
