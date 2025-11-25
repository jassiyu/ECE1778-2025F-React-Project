// Service/shareTask.ts
import { Share } from "react-native";
import type { Task } from "../types";

function formatDueDate(dueDate?: string) {
  if (!dueDate) return "";
  try {
    return new Date(dueDate).toLocaleString("en-CA", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  } catch {
    return dueDate;
  }
}

export async function shareTask(task: Task) {
  const lines: string[] = [];

  lines.push(`Task: ${task.title}`);
  lines.push(`Status: ${task.completed ? "Completed" : "Ongoing"}`);
  lines.push(`Priority: ${task.priority}`);

  const formattedDue = formatDueDate(task.dueDate);
  if (formattedDue) {
    lines.push(`Due: ${formattedDue}`);
  }

  if (task.description) {
    lines.push("");
    lines.push("Description:");
    lines.push(task.description);
  }

  const message = lines.join("\n");

  try {
    await Share.share({
      message,
      // If this task has an attached image, try sharing it as well
      ...(task.imageUri ? { url: task.imageUri } : {}),
    });
  } catch (err) {
    console.warn("Error sharing task:", err);
  }
}
