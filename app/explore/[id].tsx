// app/explore/[id].tsx
import React, { useEffect, useState } from "react";
import { View, Text, ActivityIndicator, StyleSheet } from "react-native";
import { useLocalSearchParams } from "expo-router";
import { globalStyles } from "../../styles/globalStyles";
import { colors } from "../../constants/colors";
import {
  fetchSampleTaskByIdFirebase,
  type SampleTask,
} from "../../Service/firebaseBackend";

export default function ExploreDetailScreen() {
  const { id } = useLocalSearchParams();
  const taskId = typeof id === "string" ? id : "";

  const [task, setTask] = useState<SampleTask | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!taskId) {
      setError("Invalid task id.");
      return;
    }

    const loadTask = async () => {
      try {
        setLoading(true);
        setError(null);
        const data = await fetchSampleTaskByIdFirebase(taskId);
        setTask(data);
      } catch (e) {
        console.warn("Failed to fetch sample task detail from Firebase", e);
        setError("Failed to load task details from Firebase.");
      } finally {
        setLoading(false);
      }
    };

    loadTask();
  }, [taskId]);

  if (loading) {
    return (
      <View style={globalStyles.container}>
        <ActivityIndicator size="large" color={colors.primary} />
        <Text style={styles.infoText}>Loading task details...</Text>
      </View>
    );
  }

  if (error || !task) {
    return (
      <View style={globalStyles.container}>
        <Text style={globalStyles.headerText}>Task Details (Firebase)</Text>
        <Text style={styles.errorText}>{error ?? "Task not found."}</Text>
      </View>
    );
  }

  return (
    <View style={globalStyles.container}>
      <Text style={globalStyles.headerText}>Task Details (Firebase)</Text>
      <View style={styles.card}>
        <Text style={styles.title}>{task.title}</Text>
        <Text style={styles.meta}>Category: {task.category}</Text>
        <Text style={styles.meta}>
          Status: {task.completed ? "Completed" : "Pending"}
        </Text>
        <Text style={styles.smallNote}>
          This task is fetched live from Firebase Firestore.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    marginTop: 12,
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  title: {
    fontSize: 18,
    fontWeight: "600",
    marginBottom: 8,
    color: colors.textPrimary,
  },
  meta: {
    fontSize: 14,
    color: "#555",
    marginBottom: 2,
  },
  smallNote: {
    marginTop: 10,
    fontSize: 12,
    color: "#888",
  },
  infoText: {
    marginTop: 8,
    fontSize: 14,
    color: "#555",
  },
  errorText: {
    marginTop: 12,
    fontSize: 14,
    color: "red",
  },
});
