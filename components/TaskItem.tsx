import { View, Text, StyleSheet, Pressable } from "react-native";
import Swipeable from "react-native-gesture-handler/Swipeable";
import { MaterialIcons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useDispatch } from "react-redux";
import { AppDispatch } from "../store/store";
import { toggleComplete, deleteTask } from "../features/taskSlice";
import { Task } from "../types";
import Card from "./Card";
import ActionButton from "./ActionButton";
import { colors } from "../constants/colors";
import { cardStyles } from "../styles/cardStyles";
import { auth } from "../Service/firebase";
import { deleteTaskForUser } from "../Service/userTasksBackend";

type Props = { task: Task };

export default function TaskItem({ task }: Props) {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const handleToggle = () => {
    dispatch(toggleComplete(task.id));
  };

  const handleDelete = async () => {
    dispatch(deleteTask(task.id));

    const currentUser = auth.currentUser;
    if (currentUser && currentUser.email === task.ownerEmail) {
      try {
        await deleteTaskForUser(task.id);
      } catch (err) {
        console.warn("Failed to delete task in Firestore:", err);
      }
    }
  };

  const priorityColor = {
    high: colors.todo,
    medium: colors.progress,
    low: colors.done
  }[task.priority || "low"];

  const renderRightActions = () => (
    <View style={styles.swipeActions}>
      <ActionButton variant="primary" onPress={() => router.push(`/add-edit?id=${task.id}`)}>
        <MaterialIcons name="edit" size={20} color="white" />
      </ActionButton>

      <ActionButton variant="danger" onPress={handleDelete}>
        <MaterialIcons name="delete" size={20} color="white" />
      </ActionButton>
    </View>
  );

  const due = task.dueDate
    ? new Date(task.dueDate).toLocaleDateString("en-CA", {
        month: "short",
        day: "numeric",
      })
    : "No due";

  return (
    <Swipeable renderRightActions={renderRightActions}>
      <Card>
        <View style={styles.row}>
          {/* LEFT TOGGLE (iOS style) */}
          <Pressable onPress={handleToggle} style={styles.toggleArea}>
            {task.completed ? (
              <View style={[styles.checkedCircle, { borderColor: priorityColor }]}>
                <MaterialIcons name="check" size={16} color="white" />
              </View>
            ) : (
              <View style={[styles.uncheckedCircle, { borderColor: priorityColor }]} />
            )}
          </Pressable>

          {/* CONTENT */}
          <Pressable style={{ flex: 1 }} onPress={() => router.push(`/details/${task.id}`)}>
            <Text
              style={[
                styles.title,
                task.completed && styles.completedTitle
              ]}
            >
              {task.title}
            </Text>

            <Text style={styles.subInfo}>{due}</Text>
          </Pressable>
        </View>
      </Card>
    </Swipeable>
  );
}

const CIRCLE_SIZE = 22;

const styles = StyleSheet.create({
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  toggleArea: {
    justifyContent: "center",
    alignItems: "center",
  },
  uncheckedCircle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE,
    borderWidth: 2,
  },
  checkedCircle: {
    width: CIRCLE_SIZE,
    height: CIRCLE_SIZE,
    borderRadius: CIRCLE_SIZE,
    backgroundColor: colors.textPrimary,
    justifyContent: "center",
    alignItems: "center",
  },
  title: {
    fontSize: 17,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  completedTitle: {
    color: "#9E9E9E",
    textDecorationLine: "line-through",
  },
  subInfo: {
    marginTop: 2,
    fontSize: 14,
    color: colors.textSecondary,
  },
  swipeActions: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    marginRight: 10,
  },
});