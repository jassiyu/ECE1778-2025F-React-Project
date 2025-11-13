import { useState, useEffect } from "react";
import {
  View,
  TextInput,
  Alert,
  Text,
  StyleSheet,
  Switch,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import {
  addTask,
  updateTask,
  selectTaskById,
} from "../features/tasks/taskSlice";
import type { RootState, AppDispatch } from "../store/store";
import { globalStyles } from "../styles/globalStyles";
import { colors } from "../constants/colors";
import PrimaryButton from "../components/PrimaryButton";
import CameraButton from "../components/CameraButton";

export default function AddEditScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  const dispatch = useDispatch<AppDispatch>();
  const taskId = typeof id === "string" ? id : undefined;
  const task = useSelector((state: RootState) =>
    taskId ? selectTaskById(state, taskId) : undefined
  );

  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [dueDate, setDueDate] = useState(task?.dueDate || "");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [completed, setCompleted] = useState(task?.completed || false);
  const [imageUri, setImageUri] = useState<string | undefined>(
    task?.imageUri
  );

  useEffect(() => {
    if (task) {
      setTitle(task.title);
      setDescription(task.description || "");
      setDueDate(task.dueDate || "");
      setPriority(task.priority || "medium");
      setCompleted(task.completed);
      setImageUri(task.imageUri);
    }
  }, [task]);

  const handleSubmit = () => {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      Alert.alert("Error", "Task title is required.");
      return;
    }

    const payload = {
      title: trimmedTitle,
      description,
      dueDate,
      priority,
      completed,
      imageUri,
    };

    if (task) {
      dispatch(updateTask({ id: task.id, updated: payload }));
    } else {
      dispatch(addTask(payload));
    }

    router.push("/");
  };

  return (
    <View style={globalStyles.container}>
      <Text style={globalStyles.headerText}>
        {task ? "Edit Task" : "Add Task"}
      </Text>

      <TextInput
        style={styles.input}
        placeholder="Task Title"
        value={title}
        onChangeText={setTitle}
        placeholderTextColor={colors.placeholder}
      />

      <TextInput
        style={styles.input}
        placeholder="Description"
        value={description}
        onChangeText={setDescription}
        placeholderTextColor={colors.placeholder}
        multiline
      />

      <TextInput
        style={styles.input}
        placeholder="Due Date (e.g., 2025-11-15)"
        value={dueDate}
        onChangeText={setDueDate}
        placeholderTextColor={colors.placeholder}
      />

      <TextInput
        style={styles.input}
        placeholder="Priority (low, medium, high)"
        value={priority}
        onChangeText={(text) => setPriority(text as "low" | "medium" | "high")}
        placeholderTextColor={colors.placeholder}
      />

      <View style={styles.row}>
        <Text style={styles.label}>Completed:</Text>
        <Switch
          value={completed}
          onValueChange={setCompleted}
          trackColor={{ false: "#ccc", true: colors.primary }}
        />
      </View>

      <CameraButton onCapture={(uri) => setImageUri(uri)} />

      <PrimaryButton onPress={handleSubmit}>
        {task ? "Update Task" : "Add Task"}
      </PrimaryButton>
    </View>
  );
}

const styles = StyleSheet.create({
  input: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
    fontSize: 16,
    color: colors.textPrimary,
  },
  row: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 10,
  },
  label: {
    fontSize: 16,
    color: colors.textPrimary,
    marginRight: 10,
  },
});