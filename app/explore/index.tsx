// app/explore/index.tsx
import React, { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  FlatList,
  ActivityIndicator,
  StyleSheet,
  TouchableOpacity,
} from "react-native";
import { useRouter } from "expo-router";
import { globalStyles } from "../../styles/globalStyles";
import { colors } from "../../constants/colors";
import {
  fetchSampleTasksFirebase,
  type SampleTask,
} from "../../Service/firebaseBackend";

export default function ExploreScreen() {
  const router = useRouter();

  const [tasks, setTasks] = useState<SampleTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const data = await fetchSampleTasksFirebase();
      setTasks(data);
    } catch (e) {
      console.warn("Failed to fetch sample tasks from Firebase", e);
      setError("Failed to load sample tasks from Firebase.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const renderItem = ({ item }: { item: SampleTask }) => (
    <TouchableOpacity
      style={styles.card}
      onPress={() =>
        router.push({
          pathname: "/explore/[id]",
          params: { id: item.id }, // Firestore 文档 ID
        })
      }
    >
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.meta}>Category: {item.category}</Text>
      <Text style={styles.meta}>
        Status: {item.completed ? "Completed" : "Pending"}
      </Text>
      <Text style={styles.link}>View details →</Text>
    </TouchableOpacity>
  );

  return (
    <View style={globalStyles.container}>
      <Text style={globalStyles.headerText}>Sample Tasks (Firebase)</Text>

      {loading && (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={colors.primary} />
          <Text style={styles.infoText}>Loading from Firebase...</Text>
        </View>
      )}

      {error && !loading && (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={loadTasks}>
            <Text style={styles.retryText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )}

      {!loading && !error && (
        <FlatList
          data={tasks}
          keyExtractor={(item) => item.id}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <Text style={styles.infoText}>
              No sample tasks found in Firestore.
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingVertical: 12,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 12,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 4,
    color: colors.textPrimary,
  },
  meta: {
    fontSize: 14,
    color: "#555",
  },
  link: {
    marginTop: 8,
    fontSize: 13,
    color: colors.primary,
  },
  center: {
    marginTop: 30,
    alignItems: "center",
  },
  infoText: {
    marginTop: 8,
    color: "#555",
    fontSize: 14,
  },
  errorText: {
    color: "red",
    fontSize: 14,
    textAlign: "center",
  },
  retryButton: {
    marginTop: 10,
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: colors.primary,
  },
  retryText: {
    color: colors.primary,
    fontWeight: "500",
  },
});
