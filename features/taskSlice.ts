import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../store/store";

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: string; // 保存成 "YYYY-MM-DD"
  priority: "low" | "medium" | "high";
  completed: boolean;
  imageUri?: string | null;
  ownerEmail: string;        // ⭐ 属于哪个用户
  reminderId?: string | null; // 如果有通知的话，可选
  reminderOffset?: number | null;
}

interface TasksState {
  tasks: Task[];
}

const initialState: TasksState = {
  tasks: [],
};

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    setTasks(state, action: PayloadAction<Task[]>) {
      state.tasks = action.payload;
    },
    addTask(state, action: PayloadAction<Omit<Task, "id">>) {
      // 简单起见，如果你 id 在外面生成，也可以写成 PayloadAction<Task>
      const newId = Date.now().toString();
      state.tasks.push({ ...action.payload, id: newId });
    },
    updateTask(
      state,
      action: PayloadAction<{ id: string; updated: Partial<Task> }>
    ) {
      const { id, updated } = action.payload;
      const index = state.tasks.findIndex((t) => t.id === id);
      if (index !== -1) {
        state.tasks[index] = { ...state.tasks[index], ...updated };
      }
    },
    deleteTask(state, action: PayloadAction<string>) {
      state.tasks = state.tasks.filter((t) => t.id !== action.payload);
    },
  },
});

export const { setTasks, addTask, updateTask, deleteTask } = tasksSlice.actions;

export const selectTasks = (state: RootState) => state.tasks.tasks;

export const selectTaskById = (state: RootState, id: string) =>
  state.tasks.tasks.find((t) => t.id === id);

export default tasksSlice.reducer;
