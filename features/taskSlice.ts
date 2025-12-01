import { createSlice, PayloadAction } from "@reduxjs/toolkit";
import type { RootState } from "../store/store";
import type { Task } from "../types";

interface TasksState {
  tasks: Task[];
}

const initialState: TasksState = {
  tasks: [],
};

// We allow either a full Task (with id) or a Task without id.
type NewTaskPayload = Omit<Task, "id"> | Task;

type UpdateTaskPayload = {
  id: string;
  updated: Partial<Omit<Task, "id">>;
};

const tasksSlice = createSlice({
  name: "tasks",
  initialState,
  reducers: {
    // Replace all tasks at once (used when loading from storage / Firestore)
    setTasks(state, action: PayloadAction<Task[]>) {
      state.tasks = action.payload;
    },

    // Add a task. If id is not provided, generate one.
    addTask(state, action: PayloadAction<NewTaskPayload>) {
      const payload = action.payload as any;

      // If the caller passed an id, use it; otherwise generate one.
      const id: string = (payload as Task).id ?? Date.now().toString();

      const newTask: Task = {
        ...payload,
        id,
      };

      state.tasks.push(newTask);
    },

    // Update a task by id
    updateTask(state, action: PayloadAction<UpdateTaskPayload>) {
      const { id, updated } = action.payload;
      const index = state.tasks.findIndex((t) => t.id === id);
      if (index !== -1) {
        state.tasks[index] = {
          ...state.tasks[index],
          ...updated,
        };
      }
    },

    // Delete a task by id
    deleteTask(state, action: PayloadAction<string>) {
      const id = action.payload;
      state.tasks = state.tasks.filter((t) => t.id !== id);
    },

    // Toggle the completed status of a task by id
    toggleComplete(state, action: PayloadAction<string>) {
      const id = action.payload;
      const task = state.tasks.find((t) => t.id === id);
      if (task) {
        task.completed = !task.completed;
      }
    },
  },
});

export const { setTasks, addTask, updateTask, deleteTask, toggleComplete } = tasksSlice.actions;

// Selector: get all tasks
export const selectTasks = (state: RootState) => state.tasks.tasks;

// Selector: get one task by id
export const selectTaskById = (state: RootState, id: string) =>
  state.tasks.tasks.find((t) => t.id === id);

export default tasksSlice.reducer;
