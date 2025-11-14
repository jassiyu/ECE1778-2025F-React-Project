// storage/authStorage.ts

import AsyncStorage from "@react-native-async-storage/async-storage";

const CURRENT_USER_EMAIL_KEY = "currentUserEmail";

export async function saveCurrentUserEmail(email: string) {
  try {
    await AsyncStorage.setItem(CURRENT_USER_EMAIL_KEY, email);
  } catch (e) {
    console.warn("Failed to save current user email", e);
  }
}

export async function loadCurrentUserEmail(): Promise<string | null> {
  try {
    const value = await AsyncStorage.getItem(CURRENT_USER_EMAIL_KEY);
    return value ?? null;
  } catch (e) {
    console.warn("Failed to load current user email", e);
    return null;
  }
}

export async function clearCurrentUserEmail() {
  try {
    await AsyncStorage.removeItem(CURRENT_USER_EMAIL_KEY);
  } catch (e) {
    console.warn("Failed to clear current user email", e);
  }
}
