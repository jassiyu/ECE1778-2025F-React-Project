export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  priority: "low" | "medium" | "high";
  completed: boolean;
  imageUri?: string | null;
  reminderId?: string | null;
  reminderOffset?: number | null;
  ownerEmail: string;
}
