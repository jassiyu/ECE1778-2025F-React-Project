import { Pressable, View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useDispatch } from "react-redux";
import { AppDispatch } from "../store/store";
import { deleteTask } from "../features/taskSlice";
import { Task } from "../types";
import ActionButton from "./ActionButton";
import Card from "./Card";

import { colors } from "../constants/colors";
import { textStyles } from "../styles/textStyles";
import { cardStyles } from "../styles/cardStyles";

import { auth } from "../Service/firebase";
import { deleteTaskForUser } from "../Service/userTasksBackend";
import { MaterialIcons } from "@expo/vector-icons";

type Props = {
  task: Task;
};

export default function TaskItem({ task }: Props) {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const handleDelete = async () => {
    dispatch(deleteTask(task.id));

    const currentUser = auth.currentUser;
    if (currentUser && currentUser.email === task.ownerEmail) {
      try {
        await deleteTaskForUser(task.id);
      } catch (err) {
        console.warn("Failed to delete task from Firestore:", err);
      }
    }
  };

  return (
    <Card>
      <View style={cardStyles.innerRow}>
        <Pressable
          style={({ pressed }) => [
            cardStyles.innerContent,
            { opacity: pressed ? 0.6 : 1 },
          ]}
          onPress={() => router.push(`/details/${task.id}`)}
        >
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

          {task.priority && (
            <Text style={styles.text}>Priority: {task.priority}</Text>
          )}
        </Pressable>

        <View style={cardStyles.actionColumn}>
          <ActionButton
            variant="primary"
            onPress={() => router.push(`/add-edit?id=${task.id}`)}
          >
            
            <MaterialIcons name="edit" size={20} color="Blue" />
          </ActionButton>

          <ActionButton variant="danger" onPress={handleDelete}>
            <MaterialIcons name="delete" size={20} color="Red" />
          </ActionButton>
        </View>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  text: {
    ...textStyles.body,
    color: colors.textPrimary,
    marginVertical: 2,
  },
});