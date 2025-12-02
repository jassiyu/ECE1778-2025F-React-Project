// app/(auth)/index.tsx
import React, { useState, useRef} from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  Platform,
  ToastAndroid,
  Alert,
  StyleSheet,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useDispatch, useSelector } from "react-redux";

import { colors } from "../../constants/colors";
import { globalStyles } from "../../styles/globalStyles";
import { textStyles } from "../../styles/textStyles";
import { inputStyles } from "../../styles/inputStyles";
import PrimaryButton from "../../components/PrimaryButton";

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
import { setTasks } from "../../features/taskSlice";
import type { AppDispatch } from "../../store/store";

import { login, selectUser } from "../../features/userSlice";
import * as taskStorage from "../../storage/taskStorage";

type AuthMode = "login" | "signup";

function showToast(message: string) {
  if (Platform.OS === "android") {
    ToastAndroid.show(message, ToastAndroid.SHORT);
  } else {
    Alert.alert("Info", message);
  }
}

export default function AuthScreen() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const user = useSelector(selectUser);

  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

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

  // --------------------- 本地登录 / 注册 ---------------------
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

      // ✅ 记录到 Redux
      dispatch(login(email));

      // ✅ 本地登录也开通知
      requestNotificationPermission().then(() => {
        scheduleDailyReminder();
      });

      // ✅ 进主界面
      router.replace("/(tabs)");
      return;
    }
  };

  // --------------------- Firebase LOGIN ---------------------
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

      // 保存到本地 users
      const users = await loadUsers();
      const newUsers = { ...users, [firebaseEmail]: trimmedPassword };
      await saveUsers(newUsers);

      // 从 Firestore 拉任务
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

      // ✅ Redux 记录当前用户
      dispatch(login(firebaseEmail));

      requestNotificationPermission().then(() => {
        scheduleDailyReminder();
      });

      showToast("Firebase login successful.");
      router.replace("/(tabs)");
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

  // --------------------- Firebase SIGN UP ---------------------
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
      const cred = await createUserWithEmailAndPassword(
        auth,
        trimmedEmail,
        trimmedPassword
      );

      const firebaseEmail = cred.user.email ?? trimmedEmail;

      // 保存到本地 users
      const users = await loadUsers();
      const newUsers = { ...users, [firebaseEmail]: trimmedPassword };
      await saveUsers(newUsers);

      // 从 Firestore 拉任务
      try {
        const remoteTasks = await getTasksForUser(firebaseEmail);
        dispatch(setTasks(remoteTasks));
        await taskStorage.saveTasks(remoteTasks);
      } catch (err2) {
        console.warn("Failed to load tasks from Firestore after signup:", err2);
      }

      // 登录状态
      dispatch(login(firebaseEmail));

      requestNotificationPermission().then(() => {
        scheduleDailyReminder();
      });

      showToast("Firebase sign up successful! You are now logged in.");
      router.replace("/(tabs)");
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

  // ---------------------- 清空所有本地账户 + 任务 ----------------------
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
              await AsyncStorage.removeItem("users");
              dispatch(setTasks([]));
              await taskStorage.saveTasks([]);

              try {
                await signOut(auth);
              } catch (signOutErr) {
                console.warn("Failed to sign out Firebase user:", signOutErr);
              }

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

  // ---------------------------- UI ----------------------------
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

        {/* Firebase按钮 */}
        <>
          <View style={styles.separator} />
          <PrimaryButton
            onPress={
              authMode === "login" ? handleFirebaseLogin : handleFirebaseSignup
            }
            style={styles.firebaseButton}
            testID={authMode === "login" ? "firebase-auth-button" : undefined}
          >
            {authMode === "login" ? "Login with Firebase" : "Sign Up with Firebase"}
          </PrimaryButton>
        </>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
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
});