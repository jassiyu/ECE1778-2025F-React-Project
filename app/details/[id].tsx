import React from "react";
import { View, Text, StyleSheet, Image, Alert } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
import { useSelector, useDispatch } from "react-redux";
import { deleteTask, selectTaskById } from "../../features/taskSlice";
import type { RootState, AppDispatch } from "../../store/store";
import { globalStyles } from "../../styles/globalStyles";
import TaskCard from "../../components/TaskCard";
import ActionButton from "../../components/ActionButton";
import { MaterialIcons } from "@expo/vector-icons";
import { shareTask } from "../../Service/shareTask";      // ✅ from previous step
import { exportTaskToPdf } from "../../Service/exportTaskPdf"; // ✅ NEW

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
    Alert.alert("Delete Task", "Are you sure you want to delete this task?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: () => {
          dispatch(deleteTask(task.id));
          router.back();
        },
      },
    ]);
  };

  const handleShare = async () => {
    await shareTask(task);
  };

  const handleExportPdf = async () => {
    await exportTaskToPdf(task);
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

      {/* Buttons row (Edit, Share, PDF, Delete) */}
      <View style={styles.buttons}>
        <ActionButton
          variant="primary"
          onPress={() => router.push(`/add-edit?id=${task.id}`)}
          style={styles.button}
          testID="edit-button"
        >
          <MaterialIcons name="edit" size={20} color="Blue" />
        </ActionButton>

        <ActionButton
          variant="primary"
          onPress={handleShare}
          style={styles.button}
          testID="share-button"
        >
          <MaterialIcons name="share" size={20} color="white" />
        </ActionButton>

        <ActionButton
          variant="primary"
          onPress={handleExportPdf}
          style={styles.button}
          testID="export-pdf-button"
        >
          <MaterialIcons name="picture-as-pdf" size={20} color="white" />
        </ActionButton>

        <ActionButton
          variant="danger"
          onPress={handleDelete}
          style={styles.button}
          testID="delete-button"
        >
          <MaterialIcons name="delete" size={20} color="Red" />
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
    flexWrap: "wrap", // in case it's tight on small screens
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
