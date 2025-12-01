// app/(tabs)/index.tsx
import React, { useState, useRef } from "react";
import {
  View,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  Platform,
  ToastAndroid,
  Alert,
  Pressable,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useSelector, useDispatch } from "react-redux";
import { MaterialIcons } from "@expo/vector-icons";

import { selectTasks, setTasks } from "../../features/taskSlice";
import type { AppDispatch } from "../../store/store";
import * as taskStorage from "../../storage/taskStorage";

import { colors } from "../../constants/colors";
import { globalStyles } from "../../styles/globalStyles";
import { textStyles } from "../../styles/textStyles";
import { inputStyles } from "../../styles/inputStyles";
import TaskItem from "../../components/TaskItem";
import PrimaryButton from "../../components/PrimaryButton";
import StatsOverview from "../../components/StatsOverview";
import TaskFilters from "../../components/TaskFilters";

import {
  requestNotificationPermission,
  scheduleDailyReminder,
} from "../../Service/notification";

import { auth } from "../../Service/firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
} from "firebase/auth";

import { getTasksForUser } from "../../Service/userTasksBackend";

type AuthMode = "login" | "signup";

function showToast(message: string) {
  if (Platform.OS === "android") {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert("Info", message);
  }
}

export default function HomeScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  // All tasks (for all users)
  const allTasks = useSelector(selectTasks);

  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);
  const [filter, setFilter] = useState<"all" | "today" | "upcoming">("all");
  const [sortBy, setSortBy] = useState<"none" | "due" | "priority">("none");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("asc");
  const [showCompleted, setShowCompleted] = useState(true);
  const safeDate = (value?: string) => value ? new Date(value) : null;

  const emailInputRef = useRef<TextInput | null>(null);

  // Only show tasks that belong to the current user
  const tasks = currentUserEmail
    ? allTasks.filter((t) => t.ownerEmail === currentUserEmail)
    : [];

  const loadUsers = async (): Promise<Record<string, string>> => {
    const savedUsersStr = await AsyncStorage.getItem("users");
    return savedUsersStr ? JSON.parse(savedUsersStr) : {};
  };

  const saveUsers = async (users: Record<string, string>) => {
    await AsyncStorage.setItem("users", JSON.stringify(users));
  };

  const resetAuthForm = () => {
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setError(null);
  };

  const focusEmailField = () => {
    setTimeout(() => {
      emailInputRef.current?.focus();
    }, 0);
  };

  const handleAuthSubmit = async () => {
    setError(null);

    if (!email.trim() || !password.trim()) {
      setError("Email and password are required.");
      return;
    }

    const users = await loadUsers();

    // --- SIGN UP MODE (local AsyncStorage only) ---
    if (authMode === "signup") {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

      if (!emailRegex.test(email)) {
        setError("Please enter a valid email address.");
        return;
      }

      if (!confirmPassword.trim()) {
        setError("Please confirm your password.");
        return;
      }

      if (password !== confirmPassword) {
        setError("Passwords do not match.");
        return;
      }

      if (users[email]) {
        setError("User already exists. Please login instead.");
        return;
      }

      const newUsers = { ...users, [email]: password };
      await saveUsers(newUsers);

      showToast("Sign up successful! Please log in.");

      resetAuthForm();
      setAuthMode("login");
      focusEmailField();

      return;
    }

    // --- LOGIN MODE (local AsyncStorage) ---
    if (authMode === "login") {
      if (!users[email]) {
        setError(
          "No such user in local storage. Please sign up first or use Firebase."
        );
        return;
      }

      if (users[email] !== password) {
        setError("Incorrect email or password.");
        return;
      }

      setIsAuthenticated(true);
      setCurrentUserEmail(email);

      requestNotificationPermission().then(() => {
        scheduleDailyReminder();
      });

      return;
    }
  };

  // Firebase LOGIN (Login tab)
  const handleFirebaseLogin = async () => {
    setError(null);

    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();

    if (!trimmedEmail || !trimmedPassword) {
      setError("Email and password are required.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    try {
      const loginCred = await signInWithEmailAndPassword(
        auth,
        trimmedEmail,
        trimmedPassword
      );

      const firebaseEmail = loginCred.user.email ?? trimmedEmail;

      // Ensure we also store this account in local AsyncStorage
      const users = await loadUsers();
      const newUsers = { ...users, [firebaseEmail]: trimmedPassword };
      await saveUsers(newUsers);

      // Load tasks from Firestore for this user
      try {
        const remoteTasks = await getTasksForUser(firebaseEmail);
        dispatch(setTasks(remoteTasks));
        await taskStorage.saveTasks(remoteTasks);
      } catch (loadErr) {
        console.warn(
          "Failed to load tasks from Firestore after login:",
          loadErr
        );
      }

      setIsAuthenticated(true);
      setCurrentUserEmail(firebaseEmail);

      requestNotificationPermission().then(() => {
        scheduleDailyReminder();
      });

      showToast("Firebase login successful.");
    } catch (err: any) {
      console.warn("Firebase login error:", err);

      if (err.code === "auth/user-not-found") {
        setError("No Firebase account found for this email. Please sign up first.");
        return;
      }

      if (err.code === "auth/wrong-password") {
        setError("Incorrect password for this Firebase account.");
        return;
      }

      setError("Firebase login failed. Please try again.");
    }
  };

  // Firebase SIGN UP (Sign Up tab)
  const handleFirebaseSignup = async () => {
    setError(null);

    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();
    const trimmedConfirm = confirmPassword.trim();

    if (!trimmedEmail || !trimmedPassword) {
      setError("Email and password are required.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (!trimmedConfirm) {
      setError("Please confirm your password.");
      return;
    }
    if (trimmedPassword !== trimmedConfirm) {
      setError("Passwords do not match.");
      return;
    }

    try {
      // 1. SIGN UP in Firebase
      const cred = await createUserWithEmailAndPassword(
        auth,
        trimmedEmail,
        trimmedPassword
      );

      const firebaseEmail = cred.user.email ?? trimmedEmail;

      // 2. Save to local AsyncStorage as well
      const users = await loadUsers();
      const newUsers = { ...users, [firebaseEmail]: trimmedPassword };
      await saveUsers(newUsers);

      // 3. Load tasks from Firestore for this user (likely empty on first sign up)
      try {
        const remoteTasks = await getTasksForUser(firebaseEmail);
        dispatch(setTasks(remoteTasks));
        await taskStorage.saveTasks(remoteTasks);
      } catch (err) {
        console.warn("Failed to load tasks from Firestore after signup:", err);
      }

      // 4. Log in locally
      setIsAuthenticated(true);
      setCurrentUserEmail(firebaseEmail);

      requestNotificationPermission().then(() => {
        scheduleDailyReminder();
      });

      showToast("Firebase sign up successful! You are now logged in.");
    } catch (err: any) {
      console.warn("Firebase sign up error:", err);

      if (err.code === "auth/email-already-in-use") {
        setError("This email is already registered. Please login instead.");
        return;
      }

      if (err.code === "auth/weak-password") {
        setError("Password should be at least 6 characters.");
        return;
      }

      setError("Firebase sign up failed. Please try again.");
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } catch (err) {
      console.warn("Failed to sign out from Firebase:", err);
    }

    setIsAuthenticated(false);
    setCurrentUserEmail(null);
    resetAuthForm();
    focusEmailField();
  };

  const handleClearAllUsers = async () => {
    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to delete all saved local accounts and tasks? (Firebase accounts will NOT be deleted, only signed out.)",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              // 1. Clear all local accounts in AsyncStorage
              await AsyncStorage.removeItem("users");

              // 2. Clear all tasks (Redux + storage)
              dispatch(setTasks([]));
              await taskStorage.saveTasks([]);

              // 3. Sign out from Firebase (but DO NOT delete the account)
              try {
                await signOut(auth);
              } catch (signOutErr) {
                console.warn(
                  "Failed to sign out Firebase user:",
                  signOutErr
                );
              }

              // 4. Reset local auth UI state
              setIsAuthenticated(false);
              setCurrentUserEmail(null);
              resetAuthForm();
              focusEmailField();

              // 5. Toast
              showToast(
                "All local accounts and tasks have been cleared. Firebase accounts remain, but you have been signed out."
              );
            } catch (err) {
              console.error("Error clearing users and tasks:", err);
              Alert.alert("Error", "Failed to clear data. Please try again.");
            }
          },
        },
      ]
    );
  };

  // --- AUTH SCREEN ---
  if (!isAuthenticated) {
    return (
      <SafeAreaView style={[globalStyles.container, { flex: 1 }]}>
        <Text style={textStyles.h1}>Welcome</Text>

        {/* Login / Sign Up Tabs */}
        <View style={styles.authTabs}>
          <TouchableOpacity
            style={[
              styles.authTab,
              authMode === "login" && styles.authTabActive,
            ]}
            onPress={() => {
              setAuthMode("login");
              resetAuthForm();
              focusEmailField();
            }}
          >
            <Text
              style={[
                styles.authTabText,
                authMode === "login" && styles.authTabTextActive,
              ]}
            >
              Login
            </Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[
              styles.authTab,
              authMode === "signup" && styles.authTabActive,
            ]}
            onPress={() => {
              setAuthMode("signup");
              resetAuthForm();
              focusEmailField();
            }}
          >
            <Text
              style={[
                styles.authTabText,
                authMode === "signup" && styles.authTabTextActive,
              ]}
            >
              Sign Up
            </Text>
          </TouchableOpacity>
        </View>

        {/* FORM */}
        <View style={styles.authForm}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            ref={emailInputRef}
            value={email}
            onChangeText={setEmail}
            placeholder="Enter your email"
            keyboardType="email-address"
            autoCapitalize="none"
            style={inputStyles.input}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            secureTextEntry
            style={inputStyles.input}
          />

          {authMode === "signup" && (
            <>
              <Text style={styles.label}>Confirm Password</Text>
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm your password"
                secureTextEntry
                style={inputStyles.input}
              />
            </>
          )}

          {error && <Text style={styles.errorText}>{error}</Text>}

          {/* Main Login / Sign Up button (local auth) */}
          <PrimaryButton onPress={handleAuthSubmit} style={styles.authButton}>
            {authMode === "login" ? "Login (Local)" : "Sign Up (Local)"}
          </PrimaryButton>

          {/* Clear all users + tasks */}
          <TouchableOpacity
            onPress={handleClearAllUsers}
            style={styles.clearUsersButton}
          >
            <Text style={styles.clearUsersText}>
              Clear All Saved Accounts & Tasks
            </Text>
          </TouchableOpacity>

          {/* Firebase button on LOGIN tab */}
          {authMode === "login" && (
            <>
              <View style={styles.separator} />
              <PrimaryButton
                onPress={handleFirebaseLogin}
                style={styles.firebaseButton}
                testID="firebase-auth-button"
              >
                Login with Firebase
              </PrimaryButton>
            </>
          )}

          {/* Firebase button on SIGNUP tab */}
          {authMode === "signup" && (
            <>
              <View style={styles.separator} />
              <PrimaryButton
                onPress={handleFirebaseSignup}
                style={styles.firebaseButton}
              >
                Sign Up with Firebase
              </PrimaryButton>
            </>
          )}
        </View>
      </SafeAreaView>
    );
  }

  // --- Apply Filters ---
  let displayTasks = [...tasks];

  // Filter: all / today / upcoming
  if (filter === "today") {
    const today = new Date().toDateString();
    displayTasks = displayTasks.filter((t) => {
      const d = safeDate(t.dueDate);
      return d ? d.toDateString() === today : false;
    });
  } else if (filter === "upcoming") {
    const now = new Date();
    displayTasks = displayTasks.filter((t) => {
      const d = safeDate(t.dueDate);
      return d ? d > now : false;
    });
  }

  // Filter: hide completed?
  if (!showCompleted) {
    displayTasks = displayTasks.filter((t) => !t.completed);
  }

  // --- Apply Sort ---
  if (sortBy === "due") {
    displayTasks.sort((a, b) => {
      const da = safeDate(a.dueDate)?.getTime() ?? 0; 
      const db = safeDate(b.dueDate)?.getTime() ?? 0;

      return sortOrder === "asc" ? da - db : db - da;
    });
  }

  if (sortBy === "priority") {
    const weight = { high: 3, medium: 2, low: 1 };

    displayTasks.sort((a, b) =>
      sortOrder === "asc"
        ? weight[a.priority] - weight[b.priority]
        : weight[b.priority] - weight[a.priority]
    );
  }

  // --- LOGGED IN HOME SCREEN ---
  return (
    <SafeAreaView style={[globalStyles.container, { flex: 1 }]}>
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

      <View style={styles.buttonSpacer} />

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

      <FlatList
        data={displayTasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TaskItem task={item} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={globalStyles.emptyText}>
            No tasks yet. Tap the + button to add one!
          </Text>
        }
      />

      <Pressable
        style={styles.fab}
        onPress={() =>
          router.push({
            pathname: "/add-edit",
            params: { userEmail: currentUserEmail ?? "" },
          })
        }
        accessibilityRole="button"
        accessibilityLabel="Add new task"
      >
        <MaterialIcons name="add" size={28} color="#FFFFFF" />
      </Pressable>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  list: { paddingBottom: 80 },
  buttonSpacer: { height: 8 },

  // AUTH STYLES
  authTabs: {
    flexDirection: "row",
    backgroundColor: colors.card,
    marginTop: 16,
    marginBottom: 16,
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: colors.border,
  },
  authTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    borderRadius: 10,
  },
  authTabActive: { backgroundColor: colors.primary },
  authTabText: {
    fontSize: textStyles.body.fontSize,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  authTabTextActive: { color: colors.white },
  authForm: { width: "100%", marginTop: 8 },
  label: {
    fontSize: 14,
    marginBottom: 4,
    marginTop: 12,
    color: colors.textPrimary,
  },
  errorText: { color: "red", marginTop: 8 },
  authButton: { marginTop: 20 },

  clearUsersButton: {
    marginTop: 16,
    alignItems: "center",
  },
  clearUsersText: {
    fontSize: 13,
    color: "red",
    textDecorationLine: "underline",
    textAlign: "center",
  },

  separator: {
    marginTop: 24,
    marginBottom: 12,
    height: 1,
    width: "100%",
    backgroundColor: "#ddd",
  },
  firebaseButton: {
    marginTop: 4,
  },

  // LOGGED IN PAGE
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    width: "100%",
    marginBottom: 8,
  },
  logoutButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: colors.border,
  },
  logoutButtonText: { fontSize: 14, color: colors.textPrimary },
  loggedInText: {
    alignSelf: "flex-start",
    marginBottom: 12,
    fontSize: 14,
    color: colors.textSecondary,
  },

  // Floating Add Button
  fab: {
    position: "absolute",
    right: 24,
    bottom: 90, // above the tab bar
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    elevation: 4,
    shadowColor: "#000",
    shadowOpacity: 0.25,
    shadowRadius: 4,
    shadowOffset: { width: 0, height: 2 },
  },
});
