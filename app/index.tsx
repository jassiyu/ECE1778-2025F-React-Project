// app/index.tsx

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
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useSelector, useDispatch } from "react-redux";
import { selectTasks, setTasks } from "../features/taskSlice";
import type { AppDispatch } from "../store/store";
import * as taskStorage from "../storage/taskStorage";
import { globalStyles } from "../styles/globalStyles";
import TaskItem from "../components/TaskItem";
import PrimaryButton from "../components/PrimaryButton";
import {
  requestNotificationPermission,
  scheduleDailyReminder,
} from "../Service/notification";

import { auth } from "../Service/firebase";
import { createUserWithEmailAndPassword } from "firebase/auth";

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

  // 所有任务（包含所有用户）
  const allTasks = useSelector(selectTasks);

  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);

  const emailInputRef = useRef<TextInput | null>(null);

  // ⭐ 只展示当前登录用户的 tasks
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
        setError("No such user. Please sign up first.");
        return;
      }

      if (users[email] !== password) {
        setError("Incorrect email or password.");
        return;
      }

      setIsAuthenticated(true);
      setCurrentUserEmail(email);

      // Ask for permission, then schedule daily 9am reminder
      requestNotificationPermission().then(() => {
        scheduleDailyReminder();
      });

      return;
    }
  };

  // 🔥 Extra: Sign up with Firebase (and also save to local users)
  const handleFirebaseSignUp = async () => {
    setError(null);

    const trimmedEmail = email.trim();
    const trimmedPassword = password.trim();
    const trimmedConfirm = confirmPassword.trim();

    if (!trimmedEmail || !trimmedPassword || !trimmedConfirm) {
      setError("Email, password, and confirmation are required for Firebase sign up.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError("Please enter a valid email address.");
      return;
    }

    if (trimmedPassword !== trimmedConfirm) {
      setError("Passwords do not match.");
      return;
    }

    try {
      // 1. Sign up in Firebase Auth
      const cred = await createUserWithEmailAndPassword(
        auth,
        trimmedEmail,
        trimmedPassword
      );

      const firebaseEmail = cred.user.email ?? trimmedEmail;

      // 2. Also store this user in local AsyncStorage (so your old login still works)
      const users = await loadUsers();
      const newUsers = { ...users, [firebaseEmail]: trimmedPassword };
      await saveUsers(newUsers);

      // 3. Log them in locally
      setIsAuthenticated(true);
      setCurrentUserEmail(firebaseEmail);

      // 4. Notifications
      requestNotificationPermission().then(() => {
        scheduleDailyReminder();
      });

      showToast("Firebase sign up successful! You are now logged in.");
    } catch (err: any) {
      console.error("Firebase sign up error:", err);
      let message = "Firebase sign up failed. Please try again.";
      if (err?.code === "auth/email-already-in-use") {
        message = "This email is already registered in Firebase.";
      } else if (err?.code === "auth/weak-password") {
        message = "Password should be at least 6 characters.";
      }
      setError(message);
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUserEmail(null);
    resetAuthForm();
    focusEmailField();
  };

  const handleClearAllUsers = async () => {
    Alert.alert(
      "Confirm Delete",
      "Are you sure you want to delete all saved accounts and tasks?",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            // 1. 清空所有账号
            await AsyncStorage.removeItem("users");

            // 2. 清空所有任务（Redux + 持久化存储）
            dispatch(setTasks([]));
            await taskStorage.saveTasks([]);

            // 3. 重置登录状态
            setIsAuthenticated(false);
            setCurrentUserEmail(null);
            resetAuthForm();
            focusEmailField();

            // 4. 提示
            showToast("All accounts and tasks have been cleared.");
          },
        },
      ]
    );
  };

  // --- AUTH SCREEN ---
  if (!isAuthenticated) {
    return (
      <View style={globalStyles.container}>
        <Text style={globalStyles.headerText}>Welcome</Text>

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
            style={styles.input}
          />

          <Text style={styles.label}>Password</Text>
          <TextInput
            value={password}
            onChangeText={setPassword}
            placeholder="Enter your password"
            secureTextEntry
            style={styles.input}
          />

          {authMode === "signup" && (
            <>
              <Text style={styles.label}>Confirm Password</Text>
              <TextInput
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm your password"
                secureTextEntry
                style={styles.input}
              />
            </>
          )}

          {error && <Text style={styles.errorText}>{error}</Text>}

          {/* main Login / Sign Up button (local auth) */}
          <PrimaryButton onPress={handleAuthSubmit} style={styles.authButton}>
            {authMode === "login" ? "Login" : "Sign Up"}
          </PrimaryButton>

          {/* clear all users + tasks */}
          <TouchableOpacity
            onPress={handleClearAllUsers}
            style={styles.clearUsersButton}
          >
            <Text style={styles.clearUsersText}>
              Clear All Saved Accounts & Tasks
            </Text>
          </TouchableOpacity>

          {/* ---- separator + Firebase sign up button ---- */}
          {authMode === "signup" && (
            <>
              <View style={styles.separator} />
              <PrimaryButton
                onPress={handleFirebaseSignUp}
                style={styles.firebaseButton}
                // testID is optional, but handy if you ever test it
                testID="firebase-signup-button"
              >
                Sign Up with Firebase
              </PrimaryButton>
            </>
          )}
        </View>
      </View>
    );
  }

  // --- LOGGED IN HOME SCREEN ---
  return (
    <View style={globalStyles.container}>
      <View style={styles.headerRow}>
        <Text style={globalStyles.headerText}>Task Manager</Text>
        <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </View>

      {currentUserEmail && (
        <Text style={styles.loggedInText}>Logged in as {currentUserEmail}</Text>
      )}

      <PrimaryButton
        // 把当前用户 email 通过路由参数传给 /add-edit
        onPress={() =>
          router.push({
            pathname: "/add-edit",
            params: { userEmail: currentUserEmail ?? "" },
          })
        }
      >
        Add New Task
      </PrimaryButton>

      <View style={styles.buttonSpacer} />

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => <TaskItem task={item} />}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={globalStyles.emptyText}>
            No tasks yet. Tap above to add one!
          </Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  list: { paddingBottom: 20 },
  buttonSpacer: { height: 20 },

  // AUTH STYLES
  authTabs: {
    flexDirection: "row",
    marginTop: 16,
    marginBottom: 16,
    borderRadius: 8,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#ccc",
  },
  authTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: "center",
    backgroundColor: "#f5f5f5",
  },
  authTabActive: { backgroundColor: "#007AFF" },
  authTabText: { fontSize: 16, fontWeight: "500", color: "#333" },
  authTabTextActive: { color: "#fff" },
  authForm: { width: "100%", marginTop: 8 },
  label: { fontSize: 14, marginBottom: 4, marginTop: 12, color: "#333" },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    fontSize: 14,
    backgroundColor: "#fff",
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
    borderColor: "#ccc",
  },
  logoutButtonText: { fontSize: 14, color: "#333" },
  loggedInText: {
    alignSelf: "flex-start",
    marginBottom: 12,
    fontSize: 14,
    color: "#555",
  },
});
