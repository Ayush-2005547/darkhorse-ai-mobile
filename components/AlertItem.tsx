import React from "react";
import { StyleSheet, Text, TouchableOpacity, View } from "react-native";
import { Feather } from "@expo/vector-icons";

import { useColors } from "@/hooks/useColors";
import { AnalysisResult, RiskLevel } from "@/context/AppContext";

interface AlertItemProps {
  item: AnalysisResult;
  onPress: () => void;
}

function formatTime(ts?: number): string {
  if (!ts) return "Just now";

  const d = new Date(ts);
  const now = new Date();
  const diff = now.getTime() - d.getTime();

  const mins = Math.floor(diff / 60000);
  const hrs = Math.floor(diff / 3600000);
  const days = Math.floor(diff / 86400000);

  if (days > 0) return `${days}d ago`;
  if (hrs > 0) return `${hrs}h ago`;
  if (mins > 0) return `${mins}m ago`;
  return "Just now";
}

function getRiskIcon(level: RiskLevel): string {
  if (level === "safe") return "shield";
  if (level === "warning") return "alert-triangle";
  return "alert-octagon";
}

export default function AlertItem({ item, onPress }: AlertItemProps) {
  const colors = useColors();

  const inputText = item?.inputText ?? "";
  const threatType = item?.threatType ?? "Unknown";
  const riskScore = item?.riskScore ?? 0;

  const riskColor =
    item?.riskLevel === "safe"
      ? colors.safe
      : item?.riskLevel === "warning"
        ? colors.warning
        : colors.danger;

  return (
    <TouchableOpacity
      style={[
        styles.container,
        { backgroundColor: colors.glass, borderColor: `${riskColor}22` },
      ]}
      onPress={onPress}
      activeOpacity={0.75}
    >
      <View style={[styles.iconWrap, { backgroundColor: `${riskColor}18` }]}>
        <Feather
          name={getRiskIcon(item?.riskLevel) as any}
          size={18}
          color={riskColor}
        />
      </View>

      <View style={styles.info}>
        <Text
          style={[styles.threatType, { color: colors.foreground }]}
          numberOfLines={1}
        >
          {threatType}
        </Text>

        <Text
          style={[styles.preview, { color: colors.mutedForeground }]}
          numberOfLines={1}
        >
          {(item?.inputType === "url" ? "URL" : "Message") +
            " · " +
            inputText.slice(0, 40)}
          {inputText.length > 40 ? "…" : ""}
        </Text>

        <Text style={[styles.time, { color: colors.mutedForeground }]}>
          {formatTime(item?.timestamp)}
        </Text>
      </View>

      <View style={styles.right}>
        <Text style={[styles.score, { color: riskColor }]}>{riskScore}</Text>
        <Text style={[styles.scoreLabel, { color: colors.mutedForeground }]}>
          score
        </Text>
      </View>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: 12,
    borderWidth: 1,
    padding: 12,
    gap: 12,
  },
  iconWrap: {
    width: 40,
    height: 40,
    borderRadius: 10,
    alignItems: "center",
    justifyContent: "center",
    flexShrink: 0,
  },
  info: {
    flex: 1,
    gap: 2,
  },
  threatType: {
    fontSize: 14,
    fontFamily: "Inter_600SemiBold",
  },
  preview: {
    fontSize: 12,
    fontFamily: "Inter_400Regular",
  },
  time: {
    fontSize: 11,
    fontFamily: "Inter_400Regular",
    marginTop: 2,
  },
  right: {
    alignItems: "center",
    flexShrink: 0,
  },
  score: {
    fontSize: 20,
    fontFamily: "Inter_700Bold",
    lineHeight: 22,
  },
  scoreLabel: {
    fontSize: 9,
    fontFamily: "Inter_400Regular",
    letterSpacing: 0.5,
  },
});