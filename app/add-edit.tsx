import { useState, useEffect } from "react";
import {
  View,
  TextInput,
  Alert,
  Modal,
  Text,
  Platform,
  Pressable,
  StyleSheet,
  Switch,
} from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useDispatch, useSelector } from "react-redux";
import {
  addTask,
  updateTask,
  selectTaskById,
} from "../features/taskSlice";
import type { RootState, AppDispatch } from "../store/store";
import { globalStyles } from "../styles/globalStyles";
import { colors } from "../constants/colors";
import PrimaryButton from "../components/PrimaryButton";
import CameraButton from "../components/CameraButton";
import DateTimePicker from "@react-native-community/datetimepicker";

function capitalize(s: string) {
  return s.charAt(0).toUpperCase() + s.slice(1);
}

function getPriorityColor(priority: string) {
  switch (priority) {
    case "high":
      return "#EF4444"; // red
    case "medium":
      return "#F59E0B"; // orange
    case "low":
      return "#10B981"; // green
    default:
      return colors.border;
  }
}

export default function AddEditScreen() {
  const router = useRouter();
  // 从路由获取 id（编辑模式）和 userEmail（新建任务时的 owner）
  const { id, userEmail } = useLocalSearchParams();

  const dispatch = useDispatch<AppDispatch>();
  const taskId = typeof id === "string" ? id : undefined;
  const task = useSelector((state: RootState) =>
    taskId ? selectTaskById(state, taskId) : undefined
  );

  const [title, setTitle] = useState(task?.title || "");
  const [description, setDescription] = useState(task?.description || "");
  const [dueDate, setDueDate] = useState<Date | undefined>(
    task?.dueDate ? new Date(task.dueDate) : undefined
  );
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [priority, setPriority] = useState<"low" | "medium" | "high">(
    task?.priority || "medium"
  );
  const [priorityModalVisible, setPriorityModalVisible] = useState(false);
  const [completed, setCompleted] = useState(task?.completed || false);
  const [imageUri, setImageUri] = useState<string | undefined>(task?.imageUri ?? undefined);

  useEffect(() => {
    if (task?.dueDate) {
      const parsedDate = new Date(`${task.dueDate}T12:00:00`); // noon local time
      setDueDate(parsedDate);
    }
    if (task) {
      setTitle(task.title);
      setDescription(task.description || "");
      setPriority(task.priority || "medium");
      setCompleted(task.completed);
      setImageUri(task.imageUri ?? undefined);
    }
  }, [task]);

  const handleSubmit = async () => {
    const trimmedTitle = title.trim();

    if (!trimmedTitle) {
      Alert.alert("Error", "Task title is required.");
      return;
    }

    if (dueDate) {
      const today = new Date();
      today.setHours(0, 0, 0, 0); // normalize to start of today

      const compareDate = new Date(dueDate);
      compareDate.setHours(0, 0, 0, 0);

      if (compareDate < today) {
        Alert.alert("Invalid Date", "Due date cannot be before today.");
        return;
      }
    }

    // ⭐ 决定这个任务属于哪个用户（ownerEmail）
    const ownerEmail =
      // 编辑已有任务时，保留原来的 ownerEmail
      (task as any)?.ownerEmail ||
      // 新建任务时，使用路由传进来的 userEmail
      (typeof userEmail === "string" && userEmail.length > 0
        ? userEmail
        : "");

    if (!ownerEmail) {
      Alert.alert(
        "Error",
        "No owner email found for this task. Please log in again."
      );
      return;
    }

    const payload = {
      title: trimmedTitle,
      description,
      dueDate: dueDate ? dueDate.toLocaleDateString("en-CA") : "", 
      priority,
      completed,
      imageUri,
      ownerEmail, // ⭐ 保存 ownerEmail
    };

    if (task) {
      dispatch(updateTask({ id: task.id, updated: payload }));
    } else {
      dispatch(addTask(payload));
    }

    router.back();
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

      <Pressable onPress={() => setShowDatePicker(true)} style={styles.input}>
        <Text
          style={[
            styles.dateText,
            !dueDate && { color: colors.placeholder },
          ]}
        >
          {dueDate ? dueDate.toLocaleString("en-CA", {
            dateStyle: "medium",
            timeStyle: "short"
          }) : "Select Due Date"}
        </Text>
      </Pressable>

      {showDatePicker && (
      <View style={{ marginBottom: 12, backgroundColor: colors.white, borderRadius: 8, paddingBlockEnd:15, paddingLeft:12 }}>
        <DateTimePicker
          value={dueDate || new Date()}
          mode="datetime"
          display="inline"
          onChange={(event, selectedDate) => {
            setShowDatePicker(false);
            if (selectedDate) {
              setDueDate(selectedDate);
            }
          }}
        />
      </View>
    )}
      {dueDate && (
        <Pressable
          onPress={() => setDueDate(undefined)}
          style={styles.clearButton}
        >
          <Text style={styles.clearButtonText}>Clear Date</Text>
        </Pressable>
      )}

      <Text style={styles.label}>Priority:</Text>
      <Pressable
        onPress={() => setPriorityModalVisible(true)}
        style={styles.dropdown}
      >
        <View style={styles.priorityRow}>
          <View
            style={[
              styles.priorityDot,
              { backgroundColor: getPriorityColor(priority) },
            ]}
          />
          <Text style={styles.dropdownText}>{capitalize(priority)}</Text>
        </View>
      </Pressable>

      <Modal
        visible={priorityModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setPriorityModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {["low", "medium", "high"].map((level) => (
              <Pressable
                key={level}
                style={styles.modalOption}
                onPress={() => {
                  setPriority(level as "low" | "medium" | "high");
                  setPriorityModalVisible(false);
                }}
              >
                <View style={styles.priorityRow}>
                  <View
                    style={[
                      styles.priorityDot,
                      { backgroundColor: getPriorityColor(level) },
                    ]}
                  />
                  <Text style={styles.modalOptionText}>
                    {capitalize(level)}
                  </Text>
                </View>
              </Pressable>
            ))}
          </View>
        </View>
      </Modal>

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
  dateText: {
    fontSize: 16,
    color: colors.textPrimary,
  },
  clearButton: {
    alignSelf: "flex-end",
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: colors.border,
    borderRadius: 8,
  },
  clearButtonText: {
    color: colors.textPrimary,
    fontSize: 14,
  },
  dropdown: {
    backgroundColor: colors.white,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 8,
    padding: 10,
    marginBottom: 10,
  },
  dropdownText: {
    fontSize: 16,
    color: colors.textPrimary,
  },
  priorityRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  priorityDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0, 0, 0, 0.4)",
  },
  modalContainer: {
    backgroundColor: "#fff",
    padding: 20,
    borderTopLeftRadius: 16,
    borderTopRightRadius: 16,
  },
  modalOption: {
    paddingVertical: 12,
  },
  modalOptionText: {
    fontSize: 16,
    color: colors.textPrimary,
  },
});
