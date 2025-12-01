import { View, Text, StyleSheet } from "react-native";
import { useSelector } from "react-redux";
import { RootState } from "../store/store";
import { colors } from "../constants/colors";
import { Task } from "../types";   

type Props = {
  tasks: Task[];
};

export default function StatsOverview({ tasks }: Props) {
  const total = tasks.length;
  const completed = tasks.filter((t) => t.completed).length;
  const highPriority = tasks.filter((t) => t.priority === "high").length;

  return (
    <View style={styles.container}>
      <View style={[styles.card, { backgroundColor: colors.statusOngoingBg }]}>
        <Text style={styles.number}>{total}</Text>
        <Text style={styles.label}>Total</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.statusCompletedBg }]}>
        <Text style={styles.number}>{completed}</Text>
        <Text style={styles.label}>Completed</Text>
      </View>

      <View style={[styles.card, { backgroundColor: colors.priorityHighBg }]}>
        <Text style={styles.number}>{highPriority}</Text>
        <Text style={styles.label}>High Priority</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    gap: 12,
    marginBottom: 20,
    paddingHorizontal: 4,
  },
  card: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  number: {
    fontSize: 24,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  label: {
    fontSize: 13,
    marginTop: 4,
    color: colors.textSecondary,
  },
});