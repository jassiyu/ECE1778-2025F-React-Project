// features/activities/activitiesReducer.ts
// ------------------------------------------------------
// Pure reducer function that updates activities state.
// Called automatically when dispatch() is invoked from context.
// ------------------------------------------------------

import { Activity, ActivityAction } from './activitiesTypes';

// Reducer function: takes current state and an action,
// and returns the new state without mutating the old one.
export function activitiesReducer(state: Activity[], action: ActivityAction): Activity[] {
  switch (action.type) {
    // --------------------------------------------------
    // Replace entire list (usually when loading from storage)
    // --------------------------------------------------
    case 'SET_ACTIVITIES':
      return action.payload;

    // --------------------------------------------------
    // Add a new activity (append to list)
    // --------------------------------------------------
    case 'ADD_ACTIVITY':
      return [...state, action.payload];

    // --------------------------------------------------
    // Update an existing task by ID
    // --------------------------------------------------
    case 'UPDATE_ACTIVITY':
      return state.map((activity) =>
        activity.id === action.payload.id ? action.payload : activity
      );

    // --------------------------------------------------
    // Remove an activity by ID
    // --------------------------------------------------
    case 'DELETE_ACTIVITY':
      return state.filter((activity) => activity.id !== action.payload);

    // --------------------------------------------------
    // Default: return existing state unchanged
    // --------------------------------------------------
    default:
      return state;
  }
}
