import AsyncStorage from "@react-native-async-storage/async-storage";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

export type RiskLevel = "safe" | "warning" | "danger";

export interface ThreatReason {
  type: "urgency" | "suspicious_url" | "fact_check" | "phishing" | "malware";
  label: string;
  description: string;
}

export interface ThreatAction {
  label: string;
  description: string;
}

export interface AnalysisResult {
  id: string;
  inputType: "message" | "url";
  inputText: string;
  threatType: string;
  riskScore: number;
  riskLevel: RiskLevel;
  timestamp: number;
  reasons: ThreatReason[];
  actions: ThreatAction[];
  suspiciousWords: string[];
}

interface AppContextType {
  alerts: AnalysisResult[];
  currentResult: AnalysisResult | null;
  setCurrentResult: (result: AnalysisResult | null) => void;
  addAlert: (result: AnalysisResult) => void;
  clearAlerts: () => void;
}

const AppContext = createContext<AppContextType | null>(null);

const STORAGE_KEY = "@darkhorse_alerts";

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [alerts, setAlerts] = useState<AnalysisResult[]>([]);
  const [currentResult, setCurrentResult] = useState<AnalysisResult | null>(
    null
  );

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY).then((stored) => {
      if (stored) {
        try {
          setAlerts(JSON.parse(stored));
        } catch {
          // ignore
        }
      }
    });
  }, []);

  const addAlert = useCallback((result: AnalysisResult) => {
    setAlerts((prev) => {
      const next = [result, ...prev].slice(0, 50);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    });
  }, []);

  const clearAlerts = useCallback(() => {
    setAlerts([]);
    AsyncStorage.removeItem(STORAGE_KEY);
  }, []);

  return (
    <AppContext.Provider
      value={{ alerts, currentResult, setCurrentResult, addAlert, clearAlerts }}
    >
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
