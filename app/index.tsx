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
import { useSelector } from "react-redux";
import { selectTasks } from "../features/tasks/taskSlice";
import { globalStyles } from "../styles/globalStyles";
import TaskItem from "../components/TaskItem";
import PrimaryButton from "../components/PrimaryButton";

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
  const tasks = useSelector(selectTasks);

  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUserEmail, setCurrentUserEmail] = useState<string | null>(null);

  const emailInputRef = useRef<TextInput | null>(null);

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

    // --- SIGN UP MODE ---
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

      // 清空所有输入并切回 Login
      resetAuthForm();
      setAuthMode("login");
      focusEmailField();

      return;
    }

    // --- LOGIN MODE ---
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
      return;
    }
  };

  const handleLogout = () => {
    setIsAuthenticated(false);
    setCurrentUserEmail(null);
    resetAuthForm();
    focusEmailField();
  };

  const handleClearAllUsers = async () => {
    if (Platform.OS === "web") {
      const ok = window.confirm("Are you sure you want to delete all saved accounts?");
      if (!ok) return;
    } else {
      // clear all
    }

    await AsyncStorage.removeItem("users");
    resetAuthForm();
    showToast("All saved accounts have been cleared.");
    focusEmailField();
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

          <PrimaryButton onPress={handleAuthSubmit} style={styles.authButton}>
            {authMode === "login" ? "Login" : "Sign Up"}
          </PrimaryButton>

          {/* clear all users button (for debugging/resetting) */}
          <TouchableOpacity
            onPress={handleClearAllUsers}
            style={styles.clearUsersButton}
          >
            <Text style={styles.clearUsersText}>Clear All Saved Accounts</Text>
          </TouchableOpacity>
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

      <PrimaryButton onPress={() => router.push("/add-edit")}>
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
