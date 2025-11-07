// features/activities/activitiesTypes.ts
// ------------------------------------------------------
// Defines TypeScript types and interfaces for activities.
// These describe how a task (Activity) looks, what actions
// can modify it, and how the context is structured.
// ------------------------------------------------------

import { Dispatch } from 'react';

// ------------------------------------------------------
// Activity interface (the core data model of the app)
// ------------------------------------------------------
export interface Activity {
  id: string;                     // Unique task identifier (UUID)
  title: string;                  // Name of the task
  description?: string;           // Optional text details
  startDate: string;              // Start date (YYYY-MM-DD)
  endDate: string;                // End date (YYYY-MM-DD)
  priority: 'low' | 'medium' | 'high';  // Priority level
  completed: boolean;             // Whether the task is finished
}

// ------------------------------------------------------
// Actions that can be dispatched to modify the state
// ------------------------------------------------------
// Each action has a type and an optional payload.
// Reducer uses these to decide how to update the list of tasks.
export type ActivityAction =
  | { type: 'SET_ACTIVITIES'; payload: Activity[] }   // Replace all tasks (on load)
  | { type: 'ADD_ACTIVITY'; payload: Activity }       // Add new task
  | { type: 'UPDATE_ACTIVITY'; payload: Activity }    // Update existing task
  | { type: 'DELETE_ACTIVITY'; payload: string };     // Delete task by ID

// ------------------------------------------------------
// Context value type used in ActivitiesContext
// ------------------------------------------------------
// Exposes the current list of activities, the dispatch function,
// and helper methods for loading/saving from AsyncStorage.
export interface ActivitiesContextType {
  activities: Activity[];                         // All tasks currently in memory
  dispatch: Dispatch<ActivityAction>;             // Dispatch reducer actions
  loadActivities: () => Promise<void>;            // Reload from storage
  saveActivities: (activities: Activity[]) => Promise<void>;  // Save to storage
}
