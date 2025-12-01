import { Text, StyleSheet, View } from "react-native";
import { Task } from "../types";
import Card from "./Card";
import { colors } from "../constants/colors";

type Props = {
  task: Task;
};

export default function TaskCard({ task }: Props) {
  const statusLabel = task.completed ? "Completed" : "Ongoing";

  // Badge background colors
  const statusBg = task.completed
    ? colors.statusCompletedBg
    : colors.statusOngoingBg;

  const priorityMap = {
    high: colors.priorityHighBg,
    medium: colors.priorityMediumBg,
    low: colors.priorityLowBg,
  };

  return (
    <View style={styles.container}>
      {/* Card Content */}
      <Card style={{ flex: 1 }}>
        {/* Title */}
        <Text style={styles.title}>{task.title}</Text>

        {/* Badges */}
        <View style={styles.badgeRow}>
          {/* Status Badge */}
          <View style={[styles.badge, { backgroundColor: statusBg }]}>
            <Text style={styles.badgeText}>
              {task.completed ? "✓ Completed" : "⏳ Ongoing"}
            </Text>
          </View>

          {/* Priority Badge */}
          <View
            style={[
              styles.badge,
              { backgroundColor: priorityMap[task.priority || "low"] },
            ]}
          >
            <Text style={styles.badgeText}>
              {task.priority ? task.priority : "low"}
            </Text>
          </View>
        </View>

        {/* Due Date */}
        {task.dueDate && (
          <Text style={styles.text}>
            Due:{" "}
            {new Date(task.dueDate).toLocaleString("en-CA", {
              dateStyle: "medium",
              timeStyle: "short",
            })}
          </Text>
        )}

        {/* Description */}
        <Text style={styles.sectionLabel}>Description:</Text>
        <Text style={styles.description}>
          {task.description || "No description"}
        </Text>
      </Card>
    </View>
  );
}

// ---------------- STYLES ----------------

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    width: "100%",
    alignItems: "stretch",
  },
  priorityBar: {
    width: 6,
    borderTopLeftRadius: 18,
    borderBottomLeftRadius: 18,
  },
  title: {
    fontSize: 20,
    fontWeight: "600",
    color: colors.textPrimary,
    marginBottom: 8,
  },
  badgeRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 12,
  },
  badge: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20, 
  },
  badgeText: {
    fontSize: 14,
    color: colors.textPrimary,
  },
  text: {
    fontSize: 16,
    color: colors.textPrimary,
    marginVertical: 4,
  },
  sectionLabel: {
    fontWeight: "600",
    marginTop: 12,
    marginBottom: 4,
    fontSize: 15,
    color: colors.textPrimary,
  },
  description: {
    fontSize: 14,
    color: colors.textSecondary,
    lineHeight: 20,
  },
});