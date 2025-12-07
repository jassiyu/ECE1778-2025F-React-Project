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
import type { Task } from "../types";
import { globalStyles } from "../styles/globalStyles";
import { colors } from "../constants/colors";
import PrimaryButton from "../components/PrimaryButton";
import CameraButton from "../components/CameraButton";
import DateTimePicker from "@react-native-community/datetimepicker";
import { scheduleTaskReminder, cancelReminder } from "../Service/notification";
import { auth } from "../Service/firebase";
import { upsertTaskForUser } from "../Service/userTasksBackend";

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

const fullReminderOptions = [
  { label: "No reminder", value: null },
  { label: "1 minutes before", value: 1 }, //for demo use
  { label: "15 minutes before", value: 15 },
  { label: "30 minutes before", value: 30 },
  { label: "1 hour before", value: 60 },
  { label: "2 hours before", value: 120 },
  { label: "12 hours before", value: 720 },
  { label: "1 day before", value: 1440 },
  { label: "2 days before", value: 2880 },
  { label: "1 week before", value: 10080 },
];

const dateOnlyReminderOptions = [
  { label: "No reminder", value: null },
  { label: "1 day before", value: 1440 },
  { label: "2 days before", value: 2880 },
  { label: "1 week before", value: 10080 },
];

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
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [enableTime, setEnableTime] = useState(true);
  const [priority, setPriority] = useState<"low" | "medium" | "high">(
    task?.priority || "medium"
  );
  const [priorityModalVisible, setPriorityModalVisible] = useState(false);
  const [completed, setCompleted] = useState(task?.completed || false);
  const [imageUri, setImageUri] = useState<string | undefined>(
    task?.imageUri ?? undefined
  );
  const [reminderOffset, setReminderOffset] = useState<number | null>(
    task?.reminderOffset ?? null
  ); // default 1h ahead notification
  const [reminderModalVisible, setReminderModalVisible] = useState(false);
  const reminderOptions = enableTime ? fullReminderOptions : dateOnlyReminderOptions;

  useEffect(() => {
    console.log("Saving dueDate:", dueDate?.toString());
    console.log("Saving ISO:", dueDate?.toISOString());
    if (task?.dueDate) {
      setDueDate(new Date(task.dueDate));
    }
    if (task) {
      setTitle(task.title);
      setDescription(task.description || "");
      setPriority(task.priority || "medium");
      setCompleted(task.completed);
      setImageUri(task.imageUri ?? undefined);
      setReminderOffset(
        task.reminderOffset !== undefined ? task.reminderOffset : null
      );
    }
    //await scheduleTaskReminder(taskId, title, dueDate, reminderOffset);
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

    // decide owner eamil of tasks
    const ownerEmail =
      // keep ownerEmail while editing
      (task as any)?.ownerEmail ||
      // use userEmail when creating tasks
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

    // We control the id so Redux and Firestore use the same one.
    const idForTask = task?.id ?? Date.now().toString();

    const basePayload = {
      title: trimmedTitle,
      description,
      dueDate: dueDate ? dueDate.toISOString() : "",
      priority,
      completed,
      imageUri: imageUri ?? null,
      ownerEmail, // save ownerEmail
      reminderOffset, // how early to remind
    };

    const payload: any = { ...basePayload };

    // Cancel old reminder if editing
    if (task?.reminderId) {
      await cancelReminder(task.reminderId);
    }

    if (dueDate && reminderOffset != null) {
      const reminderId = await scheduleTaskReminder(
        idForTask,
        trimmedTitle,
        dueDate,
        reminderOffset
      );
      if (reminderId) {
        payload.reminderId = reminderId;
      }
    }

    // Always include reminderOffset (null = No Reminder)
    payload.reminderOffset = reminderOffset;

    // ---- Update Redux ----
    if (task) {
      // Editing existing task
      dispatch(updateTask({ id: task.id, updated: payload }));
    } else {
      // Creating new task
      const newTask: Task = {
        id: idForTask,
        ...payload,
      };
      dispatch(addTask(newTask as any));
    }

    // ---- Sync to Firestore for Firebase-auth users ----
    const currentUser = auth.currentUser;
    if (currentUser && currentUser.email === ownerEmail) {
      const fullTask: Task = {
        id: task?.id ?? idForTask,
        ...payload,
      };

      try {
        await upsertTaskForUser(fullTask);
      } catch (err) {
        console.warn("Failed to sync task to Firestore:", err);
        // We still navigate back; local Redux state is already updated.
      }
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

      <Text style={styles.label}>Due Date:</Text>
      <Pressable onPress={() => setShowDatePicker(true)} style={styles.input}>
        <Text
          style={[
            styles.dateText,
            !dueDate && { color: colors.placeholder },
          ]}
        >
          {dueDate
            ? dueDate.toLocaleString("en-CA", {
                dateStyle: "medium",
                ...(enableTime ? { timeStyle: "short" } : {}),
              })
            : "Select Due Date"}
        </Text>
      </Pressable>


      {showDatePicker && (
        <DateTimePicker
          value={dueDate || new Date()}
          mode="date"
          display={Platform.OS === "ios" ? "inline" : "calendar"}
          onChange={(event, selectedDate) => {
            if (event.type === "dismissed") {
              setShowDatePicker(false);
              return;
            }

            const pickedDate = selectedDate || new Date();
            pickedDate.setHours(0, 0, 0, 0);

            setShowDatePicker(false);

            if (enableTime) {
              // Android → 下一步弹 Time Picker
              setDueDate(pickedDate);
              setShowTimePicker(true);
            } else {
              // iOS inline 或 date-only
              setDueDate(pickedDate);
            }
          }}
        />
      )}

      {showTimePicker && (
        <DateTimePicker
          value={dueDate || new Date()}
          mode="time"
          display="spinner"
          onChange={(event, selectedTime) => {
            if (event.type === "dismissed") {
              setShowTimePicker(false);
              return;
            }

            if (!selectedTime) {
              setShowTimePicker(false);
              return;
            }

            const finalDate = new Date(dueDate || new Date());
            finalDate.setHours(selectedTime.getHours());
            finalDate.setMinutes(selectedTime.getMinutes());

            setShowTimePicker(false);
            setDueDate(finalDate);
          }}
        />
      )}

      {/* Include Time + Switch + Clear (same row) */}
      <View
        style={{
          flexDirection: "row",
          alignItems: "center",
          justifyContent: "space-between",
        }}
      >
        <Text style={[styles.label, { paddingBottom: 12 }]}>Include Time</Text>

        <View style={{ flexDirection: "row", alignItems: "center", gap: 160, paddingBottom: 12}}>
          <Switch
            value={enableTime}
            onValueChange={(v) => {
              setEnableTime(v);

              if (!v && dueDate) {
                const newDate = new Date(dueDate);
                newDate.setHours(0, 0, 0, 0);
                setDueDate(newDate);
              }
            }}
            trackColor={{ false: "#ccc", true: colors.primary }}
          />

          {dueDate && (
            <Pressable
              onPress={() => setDueDate(undefined)}
              style={styles.clearButtonSmall}
            >
              <Text style={styles.clearButtonSmallText}>Clear</Text>
            </Pressable>
          )}
        </View>
      </View>

      <Text style={styles.label}>Reminder:</Text>
      <Pressable
        onPress={() => setReminderModalVisible(true)}
        style={styles.dropdown}
      >
        <Text style={styles.dropdownText}>
          {reminderOptions.find((opt) => opt.value === reminderOffset)?.label ??
            "Select reminder"}
        </Text>
      </Pressable>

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

      <Modal
        visible={reminderModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setReminderModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            {reminderOptions.map((option) => (
              <Pressable
                key={option.value ?? "no-reminder"}
                style={styles.modalOption}
                onPress={() => {
                  setReminderOffset(option.value);
                  setReminderModalVisible(false);
                }}
              >
                <Text style={styles.modalOptionText}>{option.label}</Text>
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
  clearButtonSmall: {
    paddingVertical: 4,
    paddingHorizontal: 10,
    backgroundColor: colors.border,
    borderRadius: 6,
  },
  clearButtonSmallText: {
    fontSize: 15,
    color: colors.textPrimary,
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
