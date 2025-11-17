import { configureStore } from "@reduxjs/toolkit";
import tasksReducer from "../features/taskSlice";
import userReducer from "../features/userSlice";

export const store = configureStore({
  reducer: {
    tasks: tasksReducer, // key = slice name, value = reducer
    user: userReducer,
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;