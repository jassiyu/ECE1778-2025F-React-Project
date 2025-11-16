// Service/userTasksBackend.ts
// Firestore CRUD helpers for REAL user tasks (not sample/explore tasks).

import {
  collection,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "./firebase"; // assumes firebase.ts exports `db`
import type { Task } from "../types";

const COLLECTION_NAME = "userTasks";

// 🔹 Load all tasks that belong to one user (by ownerEmail)
export async function fetchTasksForUser(ownerEmail: string): Promise<Task[]> {
  if (!ownerEmail) {
    return [];
  }

  const colRef = collection(db, COLLECTION_NAME);
  const q = query(colRef, where("ownerEmail", "==", ownerEmail));

  const snapshot = await getDocs(q);

  return snapshot.docs.map((docSnap) => {
    const data = docSnap.data() as Partial<Task>;

    // Ensure we always return a complete Task object
    const task: Task = {
      id: docSnap.id,
      title: data.title ?? "",
      description: data.description ?? "",
      dueDate: data.dueDate, // usually ISO string or undefined
      priority: (data.priority as Task["priority"]) ?? "medium",
      completed: data.completed ?? false,
      imageUri: data.imageUri ?? undefined,
      ownerEmail: (data.ownerEmail as string) ?? ownerEmail,
      reminderId: data.reminderId ?? undefined,
      reminderOffset:
        data.reminderOffset !== undefined
          ? (data.reminderOffset as number | null)
          : null,
    };

    return task;
  });
}

// 🔹 Create or update a single task document in Firestore
// Uses task.id as the Firestore document ID.
export async function upsertTaskForUser(task: Task): Promise<void> {
  if (!task.id) {
    throw new Error("Task must have an id to be saved to Firestore.");
  }

  const ref = doc(db, COLLECTION_NAME, task.id);

  // We persist the whole Task object; it's fine if it has extra fields.
  await setDoc(ref, task, { merge: true });
}

// 🔹 Delete a single task document from Firestore by its id
export async function deleteTaskForUser(taskId: string): Promise<void> {
  if (!taskId) return;

  const ref = doc(db, COLLECTION_NAME, taskId);
  await deleteDoc(ref);
}
