import { View, Text, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSelector, useDispatch } from "react-redux";
import { deleteTask, selectTaskById } from "../../features/tasks/taskSlice";
import type { RootState, AppDispatch } from "../../store/store";
import { globalStyles } from "../../styles/globalStyles";
import TaskCard from "../../components/TaskCard";
import ActionButton from "../../components/ActionButton";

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

  const handleDelete = () => {
    dispatch(deleteTask(task.id));
    router.push("/");
  };

  return (
    <View style={globalStyles.container}>
      <Text style={globalStyles.headerText}>Task Details</Text>
      <TaskCard task={task} />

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
});