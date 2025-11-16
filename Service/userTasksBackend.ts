// Service/userTasksBackend.ts
// Firestore CRUD helpers for REAL user tasks (per Firebase user)

import {
  collection,
  query,
  where,
  getDocs,
  doc,
  setDoc,
  deleteDoc,
} from "firebase/firestore";
import { db } from "./firebase"; // make sure firebase.ts exports `db`
import type { Task } from "../types";

const COLLECTION_NAME = "userTasks";

// 🔹 Load all tasks for a given user from Firestore
export async function getTasksForUser(ownerEmail: string): Promise<Task[]> {
  if (!ownerEmail) return [];

  const colRef = collection(db, COLLECTION_NAME);
  const q = query(colRef, where("ownerEmail", "==", ownerEmail));
  const snap = await getDocs(q);

  const tasks: Task[] = snap.docs.map((d) => {
    const data = d.data() as any;

    const task: Task = {
      id: d.id,
      title: data.title ?? "",
      description: data.description ?? "",
      dueDate: data.dueDate ?? "",
      priority: data.priority ?? "medium",
      completed: !!data.completed,
      ownerEmail: data.ownerEmail ?? ownerEmail,
      imageUri: data.imageUri ?? undefined, // 👈 keep remote image URL
      reminderOffset:
        data.reminderOffset !== undefined ? data.reminderOffset : null,
      reminderId: data.reminderId ?? undefined,
    };

    return task;
  });

  return tasks;
}

// 🔹 Upsert (create or update) a user task in Firestore
export async function upsertTaskForUser(task: Task): Promise<void> {
  if (!task.id) {
    console.warn("upsertTaskForUser: task.id is missing");
    return;
  }
  if (!task.ownerEmail) {
    console.warn("upsertTaskForUser: ownerEmail is missing");
    return;
  }

  const ref = doc(db, COLLECTION_NAME, task.id);

  // Persist the whole Task object
  await setDoc(ref, task, { merge: true });
}

// 🔹 Delete a single task document from Firestore by its id
export async function deleteTaskForUser(taskId: string): Promise<void> {
  if (!taskId) return;

  const ref = doc(db, COLLECTION_NAME, taskId);
  await deleteDoc(ref);
}
