import { configureStore } from "@reduxjs/toolkit";
import tasksReducer from "../features/taskSlice"

export const store = configureStore({
  reducer: {
    tasks: tasksReducer, // key = slice name, value = reducer
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;