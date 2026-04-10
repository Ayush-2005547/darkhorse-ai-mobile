import React, { useMemo, useState } from "react";
import {
  FlatList,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { router } from "expo-router";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { Feather } from "@expo/vector-icons";
import * as Haptics from "expo-haptics";

import { useColors } from "@/hooks/useColors";
import { useApp, type AnalysisResult, type RiskLevel } from "@/context/AppContext";
import AlertItem from "@/components/AlertItem";

type Filter = "all" | RiskLevel;

const FILTERS: { key: Filter; label: string }[] = [
  { key: "all", label: "All" },
  { key: "danger", label: "Danger" },
  { key: "warning", label: "Warning" },
  { key: "safe", label: "Safe" },
];

export default function AlertsScreen() {
  const colors = useColors();
  const insets = useSafeAreaInsets();
  const { alerts, setCurrentResult, clearAlerts } = useApp();

  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const topInset = Platform.OS === "web" ? 67 : insets.top;
  const bottomInset = Platform.OS === "web" ? 34 : insets.bottom;

  const filtered = useMemo(() => {
    let list = alerts || [];

    if (filter !== "all") {
      list = list.filter((a) => a.riskLevel === filter);
    }

    if (search.trim()) {
      const q = search.toLowerCase();
      list = list.filter(
        (a) =>
          a.threatType?.toLowerCase().includes(q) ||
          a.inputText?.toLowerCase().includes(q)
      );
    }

    return list;
  }, [alerts, filter, search]);

  const filterColor = (key: Filter) => {
    if (key === "danger") return colors.danger;
    if (key === "warning") return colors.warning;
    if (key === "safe") return colors.safe;
    return colors.primary;
  };

  const handleItem = (item: AnalysisResult) => {
    Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light);
    setCurrentResult(item);
    router.push("/result");
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.background }]}>
      <StatusBar barStyle="light-content" />

      <View style={[styles.header, { paddingTop: topInset + 8 }]}>
        <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
          <Feather name="arrow-left" size={18} color={colors.foreground} />
        </TouchableOpacity>

        <Text style={[styles.headerTitle, { color: colors.foreground }]}>
          Alerts Dashboard
        </Text>

        {alerts?.length ? (
          <TouchableOpacity onPress={clearAlerts} style={styles.backBtn}>
            <Feather name="trash-2" size={15} color={colors.danger} />
          </TouchableOpacity>
        ) : (
          <View style={styles.backBtn} />
        )}
      </View>

      <View style={styles.filterRow}>
        {FILTERS.map((f) => {
          const active = filter === f.key;
          const c = filterColor(f.key);

          return (
            <Pressable
              key={f.key}
              onPress={() => setFilter(f.key)}
              style={[
                styles.filterChip,
                {
                  backgroundColor: active ? `${c}20` : colors.glass,
                  borderColor: active ? `${c}55` : colors.glassBorder,
                },
              ]}
            >
              <Text
                style={{
                  color: active ? c : colors.mutedForeground,
                  fontSize: 12,
                  fontFamily: "Inter_600SemiBold",
                }}
              >
                {f.label}
              </Text>
            </Pressable>
          );
        })}
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <AlertItem item={item} onPress={() => handleItem(item)} />
        )}
        contentContainerStyle={{
          paddingHorizontal: 16,
          paddingBottom: bottomInset + 16,
        }}
        ItemSeparatorComponent={() => <View style={{ height: 8 }} />}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },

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

  filterRow: {
    flexDirection: "row",
    gap: 8,
    paddingHorizontal: 16,
    marginBottom: 12,
  },

  filterChip: {
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 6,
  },
});