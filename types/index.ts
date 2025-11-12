// TBD Shared TS interfaces (e.g., Task, User)

export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  completed: boolean;
  priority?: 'low' | 'medium' | 'high';
  imageUri?: string;
  category?: string;
}
/* export interface User { ... } */