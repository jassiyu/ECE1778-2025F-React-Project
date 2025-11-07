// features/activities/activitiesContext.tsx
// ------------------------------------------------------
// Provides Context API for global task state management.
// Wraps reducer logic and persistence layer.
// ------------------------------------------------------
import React, { createContext, useReducer, useContext, useEffect } from 'react';
import { activitiesReducer } from './activitiesReducer';
import { Activity, ActivitiesContextType } from './activitiesTypes';
import { loadActivities, saveActivities } from '../../storage/activitiesStorage';

const ActivitiesContext = createContext<ActivitiesContextType | undefined>(undefined);

export const ActivitiesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activities, dispatch] = useReducer(activitiesReducer, []);

  // Load saved tasks on startup
  useEffect(() => {
    (async () => {
      const stored = await loadActivities();
      dispatch({ type: 'SET_ACTIVITIES', payload: stored });
    })();
  }, []);

  // Persist tasks on each change
  useEffect(() => {
    saveActivities(activities);
  }, [activities]);

  return (
    <ActivitiesContext.Provider
      value={{
        activities,
        dispatch,
        loadActivities: async () => {
          const data = await loadActivities();
          dispatch({ type: 'SET_ACTIVITIES', payload: data });
        },
        saveActivities: async (acts) => saveActivities(acts),
      }}
    >
      {children}
    </ActivitiesContext.Provider>
  );
};

// Custom hook to access context
export const useActivities = () => {
  const context = useContext(ActivitiesContext);
  if (!context) throw new Error('useActivities must be used within an ActivitiesProvider');
  return context;
};
