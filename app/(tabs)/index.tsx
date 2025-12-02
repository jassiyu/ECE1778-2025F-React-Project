import React, { useState } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import { useSelector, useDispatch } from "react-redux";
import { MaterialIcons } from "@expo/vector-icons";

import { selectTasks } from "../../features/taskSlice";
import { logout, selectUser } from "../../features/userSlice";

import { colors } from "../../constants/colors";
import { globalStyles } from "../../styles/globalStyles";
import { textStyles } from "../../styles/textStyles";

import TaskItem from "../../components/TaskItem";
import StatsOverview from "../../components/StatsOverview";
import TaskFilters from "../../components/TaskFilters";

import { signOut } from "firebase/auth";
import { auth } from "../../Service/firebase";

export default function HomeScreen() {
  const router = useRouter();
  const dispatch = useDispatch();

  const allTasks = useSelector(selectTasks);
  const user = useSelector(selectUser);
  const currentUserEmail = user.email;

  const safeDate = (value?: string) => (value ? new Date(value) : null);

  // FILTER UI STATES
  const [filter, setFilter] = useState<"all" | "today" | "upcoming">("all");
  const [sortBy, setSortBy] =
    useState<"none" | "due" | "priority">("none");
  const [sortOrder, setSortOrder] =
    useState<"asc" | "desc">("asc");
  const [showCompleted, setShowCompleted] = useState(true);

  // Only your tasks
  const tasks = currentUserEmail
    ? allTasks.filter((t) => t.ownerEmail === currentUserEmail)
    : [];

  // ----------------------------------------------------------
  // Logout
  // ----------------------------------------------------------
  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch {}
    dispatch(logout());
    router.replace("/(auth)");
  };

  // ----------------------------------------------------------
  // Apply filters
  // ----------------------------------------------------------
  let displayTasks = [...tasks];

  if (filter === "today") {
    const today = new Date().toDateString();
    displayTasks = displayTasks.filter((t) => {
      const d = safeDate(t.dueDate);
      return d ? d.toDateString() === today : false;
    });
  }

  if (filter === "upcoming") {
    const now = new Date();
    displayTasks = displayTasks.filter((t) => {
      const d = safeDate(t.dueDate);
      return d ? d > now : false;
    });
  }

  if (!showCompleted) {
    displayTasks = displayTasks.filter((t) => !t.completed);
  }

  if (sortBy === "due") {
    displayTasks.sort((a, b) => {
      const da = safeDate(a.dueDate)?.getTime() ?? 0;
      const db = safeDate(b.dueDate)?.getTime() ?? 0;
      return sortOrder === "asc" ? da - db : db - da;
    });
  }

  if (sortBy === "priority") {
    const weight: Record<string, number> = { high: 3, medium: 2, low: 1 };
    displayTasks.sort((a, b) =>
      sortOrder === "asc"
        ? weight[a.priority] - weight[b.priority]
        : weight[b.priority] - weight[a.priority]
    );
  }

  // ----------------------------------------------------------
  // UI
  // ----------------------------------------------------------
  return (
    <SafeAreaView style={[globalStyles.container, { flex: 1 }]}>
      {/* HEADER */}
      <View style={styles.headerRow}>
        <Text style={textStyles.h2}>Task Manager</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {currentUserEmail && (
        <Text style={styles.loggedInText}>
          Logged in as {currentUserEmail}
        </Text>
      )}

      <StatsOverview tasks={tasks} />

      <TaskFilters
        filter={filter}
        onChangeFilter={setFilter}
        sortBy={sortBy}
        setSortBy={setSortBy}
        sortOrder={sortOrder}
        setSortOrder={setSortOrder}
        showCompleted={showCompleted}
        onToggleCompleted={() => setShowCompleted((prev) => !prev)}
      />

      {/* TASK LIST */}
      <FlatList
        data={displayTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TaskItem task={item} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={globalStyles.emptyText}>
            No tasks yet. Tap + to add one!
          </Text>
        }
      />

      {/* Add Button */}
      <Pressable
        style={styles.fab}
        onPress={() =>
          router.push({
            pathname: "/add-edit",
            params: { userEmail: currentUserEmail ?? "" },
          })
        }
      >
        <MaterialIcons name="add" size={28} color="#FFFFFF" />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  list: { paddingBottom: 80 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 8,
  },
  logoutButton: {
    borderWidth: 1,
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderColor: colors.border,
  },
  logoutButtonText: { color: colors.textPrimary },
  loggedInText: {
    color: colors.textSecondary,
    marginBottom: 12,
  },
  fab: {
    position: "absolute",
    right: 24,
    bottom: 90,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
});