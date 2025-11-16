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
      // Firestore may have string or null here – both are OK with Task type
      imageUri:
        data.imageUri === undefined ? null : (data.imageUri as string | null),
      reminderOffset:
        data.reminderOffset !== undefined
          ? (data.reminderOffset as number | null)
          : null,
      reminderId:
        data.reminderId === undefined ? null : (data.reminderId as string | null),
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

  // 🔸 Scrub all `undefined` values, because Firestore does not allow them.
  //    (null is OK, missing field is OK; only `undefined` is forbidden.)
  const cleaned: any = { ...task };
  Object.keys(cleaned).forEach((key) => {
    if (cleaned[key] === undefined) {
      delete cleaned[key];
    }
  });

  await setDoc(ref, cleaned, { merge: true });
}

// 🔹 Delete a single task document from Firestore by its id
export async function deleteTaskForUser(taskId: string): Promise<void> {
  if (!taskId) return;

  const ref = doc(db, COLLECTION_NAME, taskId);
  await deleteDoc(ref);
}
