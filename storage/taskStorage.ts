import AsyncStorage from "@react-native-async-storage/async-storage";
import { Task } from "../types";

// STORAGE_KEY constant for this app
const STORAGE_KEY = "@TaskManager_tasks";

// Load tasks from AsyncStorage
export async function loadTasks(): Promise<Task[]> {
  try {
    const saved = await AsyncStorage.getItem(STORAGE_KEY);
    if (!saved) return []; 
    const parsed = JSON.parse(saved);
    return Array.isArray(parsed) ? (parsed as Task[]) : [];
  } catch {
    return [];
  }
}

// Save tasks to AsyncStorage
export async function saveTasks(activities: Task[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(activities));
  } catch {
    // Fail silently
  }
}
