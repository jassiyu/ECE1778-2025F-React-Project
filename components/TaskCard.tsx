import { Text, StyleSheet } from "react-native";
import { Task } from "../types";
import Card from "./Card";
import { colors } from "../constants/colors";

type Props = {
  task: Task;
};

export default function TaskCard({ task }: Props) {
  return (
    <Card>
      <Text style={styles.text}>Title: {task.title}</Text>
      {task.dueDate && (
        <Text style={styles.text}>
          Due:{" "}
          {new Date(task.dueDate).toLocaleString("en-CA", {
            dateStyle: "medium",
            timeStyle: "short",
          })}
        </Text>
      )}
      <Text style={styles.text}>
        Status: {task.completed ? "Completed" : "Ongoing"}
      </Text>
      {task.priority && <Text style={styles.text}>Priority: {task.priority}</Text>}
      <Text style={styles.sectionLabel}>Description:</Text>
      <Text style={styles.description}>{task.description || "No description"}</Text>
    </Card>
  );
}

const styles = StyleSheet.create({
  text: {
    fontSize: 18,
    color: colors.textPrimary,
    marginVertical: 5,
  },
  sectionLabel: {
    fontWeight: "600",
    marginTop: 12,
    marginBottom: 4,
    fontSize: 16,
    color: "#333"
  },
  description: {
    fontSize: 15,
    color: "#555",
    lineHeight: 20
  },
});