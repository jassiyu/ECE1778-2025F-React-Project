export interface Task {
  id: string;
  title: string;
  description?: string;
  dueDate?: string;
  priority: "low" | "medium" | "high";
  completed: boolean;
  imageUri?: string | null;
  reminderId?: string | null;
  // ⭐ 新增：这个任务属于哪个用户
  ownerEmail: string;
}
