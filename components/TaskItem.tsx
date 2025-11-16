import { Pressable, View, Text, StyleSheet } from "react-native";
import { useRouter } from "expo-router";
import { useDispatch } from "react-redux";
import { AppDispatch } from "../store/store";
import { deleteTask } from "../features/taskSlice";
import { Task } from "../types";
import ActionButton from "./ActionButton";
import Card from "./Card";
import { colors } from "../constants/colors";
import { auth } from "../Service/firebase";
import { deleteTaskForUser } from "../Service/userTasksBackend";


type Props = {
  task: Task;
};

export default function TaskItem({ task }: Props) {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const handleDelete = async () => {
    // Always remove from local Redux state
    dispatch(deleteTask(task.id));

    // If this is a Firebase-auth user and they own this task, also delete from Firestore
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
    <Card style={styles.card}>
      <Pressable
        style={({ pressed }) => [styles.content, { opacity: pressed ? 0.6 : 1 }]}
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
        {task.priority && <Text style={styles.text}>Priority: {task.priority}</Text>}
      </Pressable>

      <View style={styles.buttons}>
        <ActionButton
          variant="primary"
          onPress={() => router.push(`/add-edit?id=${task.id}`)}
        >
          Edit
        </ActionButton>

        <ActionButton variant="danger" onPress={handleDelete}>
          Delete
        </ActionButton>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  content: {
    flex: 1,
    flexDirection: "column",
  },
  text: {
    fontSize: 16,
    color: colors.textPrimary,
    marginVertical: 3,
  },
  buttons: {
    flexDirection: "column",
    gap: 10,
  },
});