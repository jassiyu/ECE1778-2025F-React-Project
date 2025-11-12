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
      {task.dueDate && <Text style={styles.text}>Due: {task.dueDate}</Text>}
      <Text style={styles.text}>
        Status: {task.completed ? "Completed" : "Pending"}
      </Text>
      {task.priority && <Text style={styles.text}>Priority: {task.priority}</Text>}
      {task.description && <Text style={styles.text}>{task.description}</Text>}
    </Card>
  );
}

const styles = StyleSheet.create({
  text: {
    fontSize: 18,
    color: colors.textPrimary,
    marginVertical: 5,
  },
});