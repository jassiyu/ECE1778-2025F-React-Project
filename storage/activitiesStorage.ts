// storage/activitiesStorage.ts
// ------------------------------------------------------
// Loads and saves task data to local AsyncStorage.
// Includes basic validation for structure.
// ------------------------------------------------------
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Activity } from '../features/activities/activitiesTypes';

const STORAGE_KEY = 'ACTIVITIES_STORAGE_KEY';

// Validate date format (YYYY-MM-DD)
function isValidDate(str: string): boolean {
  return /^\d{4}-\d{2}-\d{2}$/.test(str);
}

// Load all tasks safely
export async function loadActivities(): Promise<Activity[]> {
  try {
    const data = await AsyncStorage.getItem(STORAGE_KEY);
    if (!data) return [];
    const parsed = JSON.parse(data);
    if (!Array.isArray(parsed)) return [];

    // Ensure all required fields exist
    return parsed.map((a: any) => ({
      id: String(a.id ?? Math.random().toString()),
      title: a.title ?? 'Untitled Task',
      description: a.description ?? '',
      startDate: isValidDate(a.startDate) ? a.startDate : '',
      endDate: isValidDate(a.endDate) ? a.endDate : '',
      priority: ['low', 'medium', 'high'].includes(a.priority) ? a.priority : 'low',
      completed: a.completed ?? false,
    }));
  } catch (error) {
    console.warn('Error loading activities:', error);
    return [];
  }
}

// Save tasks to storage
export async function saveActivities(activities: Activity[]): Promise<void> {
  try {
    await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(activities));
  } catch (error) {
    console.warn('Error saving activities:', error);
  }
}
