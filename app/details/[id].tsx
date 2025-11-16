import { View, Text, StyleSheet, Image } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSelector, useDispatch } from "react-redux";
import { deleteTask, selectTaskById } from "../../features/taskSlice";
import type { RootState, AppDispatch } from "../../store/store";
import { globalStyles } from "../../styles/globalStyles";
import TaskCard from "../../components/TaskCard";
import ActionButton from "../../components/ActionButton";
import { auth } from "../../Service/firebase";
import { deleteTaskForUser } from "../../Service/userTasksBackend";


export default function DetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const dispatch = useDispatch<AppDispatch>();

  const taskId = typeof id === "string" ? id : undefined;
  const task = useSelector((state: RootState) =>
    taskId ? selectTaskById(state, taskId) : undefined
  );

  if (!task) {
    return (
      <View style={globalStyles.container}>
        <Text style={globalStyles.headerText}>Task Not Found</Text>
      </View>
    );
  }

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

    router.push("/");
  };


  return (
    <View style={globalStyles.container}>
      <Text style={globalStyles.headerText}>Task Details</Text>

      {/* Task text info (title, description, etc.) */}
      <TaskCard task={task} />

      {/* Show attached photo if it exists */}
      {task.imageUri && (
        <View style={styles.imageWrapper}>
          <Text style={styles.imageLabel}>Attached Photo:</Text>
          <Image
            source={{ uri: task.imageUri }}
            style={styles.image}
            resizeMode="cover"
          />
        </View>
      )}

      <View style={styles.buttons}>
        <ActionButton
          variant="primary"
          onPress={() => router.push(`/add-edit?id=${task.id}`)}
          style={styles.button}
          testID="edit-button"
        >
          Edit
        </ActionButton>
        <ActionButton
          variant="danger"
          onPress={handleDelete}
          style={styles.button}
          testID="delete-button"
        >
          Delete
        </ActionButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  buttons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    gap: 10,
  },
  button: {
    flex: 1,
  },
  imageWrapper: {
    marginTop: 16,
    marginBottom: 8,
    alignSelf: "stretch",
  },
  imageLabel: {
    fontSize: 14,
    marginBottom: 6,
    color: "#555",
  },
  image: {
    width: "100%",
    height: 220,
    borderRadius: 12,
    backgroundColor: "#eee",
  },
});
