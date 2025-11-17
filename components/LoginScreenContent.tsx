import React, { useState, useRef } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Platform,
  ToastAndroid,
  Alert,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useRouter } from "expo-router";
import { useDispatch } from "react-redux";

import { AppDispatch } from "../store/store";
import { login as loginUser } from "../features/userSlice";
import { setTasks } from "../features/taskSlice";
import * as taskStorage from "../storage/taskStorage";

import { colors } from "../constants/colors";
import { textStyles } from "../styles/textStyles";
import { inputStyles } from "../styles/inputStyles";
import PrimaryButton from "./PrimaryButton";
import {
  requestNotificationPermission,
  scheduleDailyReminder,
} from "../Service/notification";

import { auth } from "../Service/firebase";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { getTasksForUser } from "../Service/userTasksBackend";

type AuthMode = "login" | "signup";

function showToast(message: string) {
  if (Platform.OS === "android") ToastAndroid.show(message, ToastAndroid.SHORT);
  else Alert.alert("Info", message);
}

export default function LoginScreenContent() {
  const router = useRouter();
  const dispatch = useDispatch<AppDispatch>();

  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [error, setError] = useState<string | null>(null);

  const emailRef = useRef<TextInput | null>(null);

  // Load saved users
  const loadUsers = async (): Promise<Record<string, string>> => {
    const saved = await AsyncStorage.getItem("users");
    return saved ? JSON.parse(saved) : {};
  };

  const saveUsers = async (users: Record<string, string>) =>
    AsyncStorage.setItem("users", JSON.stringify(users));

  const reset = () => {
    setEmail("");
    setPassword("");
    setConfirmPassword("");
    setError(null);
  };

  const goToHome = (userEmail: string) => {
    dispatch(loginUser(userEmail)); // update global state
    router.replace("/");
  };

  // -----------------------
  // LOCAL LOGIN
  // -----------------------
  const handleLocalLogin = async () => {
    setError(null);

    if (!email || !password) {
      setError("Email and password required.");
      return;
    }

    const users = await loadUsers();

    if (!users[email] || users[email] !== password) {
      setError("Incorrect email or password.");
      return;
    }

    goToHome(email);

    requestNotificationPermission().then(scheduleDailyReminder);
  };

  // -----------------------
  // LOCAL SIGN UP
  // -----------------------
  const handleLocalSignup = async () => {
    setError(null);

    const users = await loadUsers();

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) return setError("Invalid email.");
    if (password !== confirmPassword)
      return setError("Passwords do not match.");

    if (users[email]) {
      return setError("User already exists.");
    }

    const updated = { ...users, [email]: password };
    await saveUsers(updated);

    showToast("Sign up successful. Log in now.");
    setAuthMode("login");
  };

  // -----------------------
  // FIREBASE LOGIN / SIGNUP
  // -----------------------
  const handleFirebase = async () => {
    setError(null);

    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      const userEmail = cred.user.email!;

      const users = await loadUsers();
      await saveUsers({ ...users, [userEmail]: password });

      const remote = await getTasksForUser(userEmail);
      dispatch(setTasks(remote));
      await taskStorage.saveTasks(remote);

      goToHome(userEmail);
    } catch (e: any) {
      if (e.code === "auth/email-already-in-use") {
        // Login instead
        const cred = await signInWithEmailAndPassword(auth, email, password);
        const userEmail = cred.user.email!;

        const users = await loadUsers();
        await saveUsers({ ...users, [userEmail]: password });

        const remote = await getTasksForUser(userEmail);
        dispatch(setTasks(remote));
        await taskStorage.saveTasks(remote);

        goToHome(userEmail);
      } else {
        setError("Firebase auth failed.");
      }
    }
  };

  return (
    <View style={{ flex: 1, padding: 20 }}>
      <Text style={textStyles.h1}>Welcome</Text>

      {/* SWITCH TABS */}
      <View style={styles.authTabs}>
        <TouchableOpacity
          style={[styles.authTab, authMode === "login" && styles.authTabActive]}
          onPress={() => {
            setAuthMode("login");
            reset();
            setTimeout(() => emailRef.current?.focus(), 100);
          }}
        >
          <Text style={authMode === "login" ? styles.tabTextActive : styles.tabText}>
            Login
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.authTab, authMode === "signup" && styles.authTabActive]}
          onPress={() => {
            setAuthMode("signup");
            reset();
            setTimeout(() => emailRef.current?.focus(), 100);
          }}
        >
          <Text style={authMode === "signup" ? styles.tabTextActive : styles.tabText}>
            Sign Up
          </Text>
        </TouchableOpacity>
      </View>

      {/* FORM */}
      <View>
        <Text style={styles.label}>Email</Text>
        <TextInput
          ref={emailRef}
          placeholder="Enter your email"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
          style={inputStyles.input}
        />

        <Text style={styles.label}>Password</Text>
        <TextInput
          placeholder="Enter password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
          style={inputStyles.input}
        />

        {authMode === "signup" && (
          <>
            <Text style={styles.label}>Confirm Password</Text>
            <TextInput
              placeholder="Confirm password"
              secureTextEntry
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              style={inputStyles.input}
            />
          </>
        )}

        {error && <Text style={styles.error}>{error}</Text>}

        <PrimaryButton
          onPress={authMode === "login" ? handleLocalLogin : handleLocalSignup}
          style={{ marginTop: 20 }}
        >
          {authMode === "login" ? "Login (Local)" : "Sign Up (Local)"}
        </PrimaryButton>

        <PrimaryButton onPress={handleFirebase} style={{ marginTop: 12 }}>
          Login / Sign Up with Firebase
        </PrimaryButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  authTabs: {
    flexDirection: "row",
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 10,
    marginTop: 20,
    marginBottom: 20,
    overflow: "hidden",
  },
  authTab: {
    flex: 1,
    paddingVertical: 12,
    alignItems: "center",
  },
  authTabActive: {
    backgroundColor: colors.primary,
  },
  tabText: {
    color: colors.textPrimary,
    fontSize: 16,
    fontWeight: "600",
  },
  tabTextActive: {
    color: colors.white,
    fontSize: 16,
    fontWeight: "600",
  },
  label: {
    marginTop: 12,
    marginBottom: 6,
    color: colors.textPrimary,
  },
  error: {
    color: colors.danger,
    marginTop: 10,
  },
});