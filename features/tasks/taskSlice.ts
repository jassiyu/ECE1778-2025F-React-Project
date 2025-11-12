import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { saveTasks } from "../../storage/taskStorage";
import { Task } from "../../types";
import { RootState } from "../../store/store";

// Define the TasksState interface
interface TaskState {
  tasks: Task[];
  loaded: boolean;
}

// Initial state
const initialState: TaskState = {
  tasks: [],
  loaded: false,
};

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
    reducers: {
    // Add a new task
    addTask: (state, action: PayloadAction<Omit<Task, "id">>) => {
      const id = Date.now().toString(); // Unique ID
      const newTask: Task = { id, ...action.payload };
      state.tasks.push(newTask);

      // TODO: Replace with async thunk in production
      saveTasks(state.tasks).catch(() => {});
    },

    // Update a task by ID
    updateTask: (
      state,
      action: PayloadAction<{ id: string; updated: Omit<Task, "id"> }>
    ) => {
      const { id, updated } = action.payload;
      const idx = state.tasks.findIndex((t) => t.id === id);
      if (idx !== -1) {
        state.tasks[idx] = { id, ...updated };

        // TODO: Replace with async thunk in production
        saveTasks(state.tasks).catch(() => {});
      }
    },

    // Delete a task by ID
    deleteTask: (state, action: PayloadAction<string>) => {
      state.tasks = state.tasks.filter((t) => t.id !== action.payload);

      // TODO: Replace with async thunk in production
      saveTasks(state.tasks).catch(() => {});
    },

    // Load tasks from AsyncStorage (or backend)
    setTasks: (state, action: PayloadAction<Task[]>) => {
      state.tasks = action.payload;
      state.loaded = true;
    },
  },
});

// Export actions
export const { addTask, updateTask, deleteTask, setTasks } = tasksSlice.actions;

// Selectors
export const selectTasks = (state: RootState) => state.tasks.tasks;

export const selectTaskById = (state: RootState, id: string) =>
  state.tasks.tasks.find((t) => t.id === id);

export default tasksSlice.reducer;
