import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  RefreshControl,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

import { globalStyles } from "../../styles/globalStyles";
import { colors } from "../../constants/colors";
import { textStyles } from "../../styles/textStyles";
import { fetchWeather, WeatherData } from "../../Service/weatherApi";

// ---- City selector config ----
type CityKey = "toronto" | "newyork" | "vancouver" | "beijing";

type CityInfo = {
  label: string; // Short name for chip
  subtitle: string; // Extra descriptive text
  lat: number;
  lon: number;
};

const CITIES: Record<CityKey, CityInfo> = {
  toronto: {
    label: "Toronto",
    subtitle: "Toronto, Canada",
    lat: 43.65107,
    lon: -79.347015,
  },
  newyork: {
    label: "New York",
    subtitle: "New York, USA",
    lat: 40.7128,
    lon: -74.006,
  },
  vancouver: {
    label: "Vancouver",
    subtitle: "Vancouver, Canada",
    lat: 49.2827,
    lon: -123.1207,
  },
  beijing: {
    label: "Beijing",
    subtitle: "Beijing, China",
    lat: 39.9042,
    lon: 116.4074,
  },
};

// ---- Weather helpers ----
function getWeatherIcon(code: number): string {
  if (code === 0) return "☀️"; // clear
  if (code === 1 || code === 2 || code === 3) return "🌤️"; // partly cloudy
  if (code === 45 || code === 48) return "🌫️";
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) return "🌧️";
  if ((code >= 71 && code <= 77) || (code >= 85 && code <= 86)) return "❄️";
  if (code >= 95) return "⛈️";
  return "☁️";
}

function getWeatherLabel(code: number): string {
  if (code === 0) return "Clear sky";
  if (code === 1 || code === 2 || code === 3) return "Partly cloudy";
  if (code === 45 || code === 48) return "Fog";
  if (code >= 51 && code <= 67) return "Drizzle / Rain";
  if (code >= 71 && code <= 77) return "Snow";
  if (code >= 80 && code <= 82) return "Showers";
  if (code >= 95) return "Thunderstorm";
  return "Cloudy";
}

export default function WeatherScreen() {
  const [selectedCity, setSelectedCity] = useState<CityKey>("toronto");
  const [data, setData] = useState<WeatherData | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setError(null);
    setLoading(true);
    try {
      const city = CITIES[selectedCity];
      const w = await fetchWeather(city.lat, city.lon);
      setData(w);
    } catch (e: any) {
      console.warn("Failed to fetch weather", e);
      setError("Failed to load weather. Please try again.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [selectedCity]);

  useEffect(() => {
    load();
  }, [load]);

  const onRefresh = () => {
    setRefreshing(true);
    load();
  };

  if (loading && !data) {
    return (
      <SafeAreaView style={[globalStyles.container, { flex: 1 }]}>
        <Text style={textStyles.body}>Loading weather...</Text>
      </SafeAreaView>
    );
  }

  if (!data) {
    return (
      <SafeAreaView style={[globalStyles.container, { flex: 1 }]}>
        <Text style={textStyles.body}>
          {error ?? "Weather data unavailable."}
        </Text>
      </SafeAreaView>
    );
  }

  const { current, hourly, daily } = data;
  const icon = getWeatherIcon(current.weatherCode);
  const label = getWeatherLabel(current.weatherCode);
  const hourlyPreview = hourly.slice(0, 8); // next ~8 hours
  const cityInfo = CITIES[selectedCity];

  return (
    <SafeAreaView style={[globalStyles.container, { flex: 1 }]}>
      <ScrollView
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        contentContainerStyle={styles.scrollContent}
      >
        {/* City selector row */}
        <View style={styles.cityRow}>
          {(Object.entries(CITIES) as [CityKey, CityInfo][]).map(
            ([key, info]) => {
              const active = key === selectedCity;
              return (
                <Pressable
                  key={key}
                  onPress={() => setSelectedCity(key)}
                  style={[
                    styles.cityChip,
                    active && styles.cityChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.cityChipText,
                      active && styles.cityChipTextActive,
                    ]}
                  >
                    {info.label}
                  </Text>
                </Pressable>
              );
            }
          )}
        </View>
        <Text style={styles.citySubtitle}>{cityInfo.subtitle}</Text>

        {/* Current section */}
        <View style={styles.currentBox}>
          <View style={styles.currentRow}>
            <Text style={styles.currentTemp}>
              {Math.round(current.temperature)}°C
            </Text>
            <Text style={styles.currentIcon}>{icon}</Text>
          </View>
          <Text style={styles.currentLabel}>{label}</Text>
          <Text style={styles.currentMeta}>
            Wind: {Math.round(current.windSpeed)} km/h
          </Text>
        </View>

        {/* Hourly preview */}
        <Text style={styles.sectionTitle}>Next Hours</Text>
        <View style={styles.hourlyRow}>
          {hourlyPreview.map((h) => {
            const hour = h.time.toLocaleTimeString("en-CA", {
              hour: "numeric",
            });
            return (
              <View key={h.time.toISOString()} style={styles.hourCard}>
                <Text style={styles.hourText}>{hour}</Text>
                <Text style={styles.hourTemp}>
                  {Math.round(h.temperature)}°
                </Text>
                {h.precipProb != null && (
                  <Text style={styles.hourMeta}>{h.precipProb}%</Text>
                )}
              </View>
            );
          })}
        </View>

        {/* Daily forecast */}
        <Text style={styles.sectionTitle}>7-day Forecast</Text>
        <View style={styles.dailyRow}>
          {daily.map((d) => {
            const day = d.date.toLocaleDateString("en-CA", {
              weekday: "short",
            });
            return (
              <View key={d.date.toISOString()} style={styles.dayCard}>
                <Text style={styles.dayText}>{day}</Text>
                <Text style={styles.dayIcon}>
                  {getWeatherIcon(d.weatherCode)}
                </Text>
                <Text style={styles.dayTemp}>
                  {Math.round(d.maxTemp)}° / {Math.round(d.minTemp)}°
                </Text>
                {d.precipProbMax != null && (
                  <Text style={styles.dayMeta}>{d.precipProbMax}%</Text>
                )}
              </View>
            );
          })}
        </View>

        {error && <Text style={styles.errorText}>{error}</Text>}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  scrollContent: {
    paddingBottom: 40,
  },

  // City selector
  cityRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    marginBottom: 4,
    width: "100%",
  },
  cityChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
  },
  cityChipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  cityChipText: {
    fontSize: 13,
    color: colors.textPrimary,
  },
  cityChipTextActive: {
    color: colors.white,
    fontWeight: "600",
  },
  citySubtitle: {
    fontSize: 13,
    color: colors.textSecondary,
    marginBottom: 12,
  },

  // Current weather
  currentBox: {
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    width: "100%",
  },
  currentRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  currentTemp: {
    fontSize: 48,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  currentIcon: {
    fontSize: 40,
  },
  currentLabel: {
    marginTop: 4,
    fontSize: 18,
    color: colors.textPrimary,
  },
  currentMeta: {
    marginTop: 4,
    fontSize: 14,
    color: colors.textSecondary,
  },

  // Sections
  sectionTitle: {
    ...textStyles.h3,
    alignSelf: "flex-start",
    marginBottom: 8,
    marginTop: 8,
  },

  // Hourly
  hourlyRow: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
    marginBottom: 16,
    flexWrap: "wrap",
    gap: 8,
  },
  hourCard: {
    flexBasis: "22%",
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingVertical: 8,
    alignItems: "center",
  },
  hourText: {
    fontSize: 12,
    color: colors.textSecondary,
  },
  hourTemp: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
    marginTop: 4,
  },
  hourMeta: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },

  // Daily
  dailyRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
    width: "100%",
  },
  dayCard: {
    flexBasis: "24%",
    backgroundColor: colors.card,
    borderRadius: 12,
    paddingVertical: 10,
    alignItems: "center",
  },
  dayText: {
    fontSize: 13,
    color: colors.textSecondary,
  },
  dayIcon: {
    fontSize: 24,
    marginVertical: 2,
  },
  dayTemp: {
    fontSize: 13,
    color: colors.textPrimary,
  },
  dayMeta: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: 2,
  },

  errorText: {
    marginTop: 16,
    color: colors.danger,
    fontSize: 13,
  },
});
