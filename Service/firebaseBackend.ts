// Service/firebaseBackend.ts
import {
  collection,
  getDocs,
  doc,
  getDoc,
} from "firebase/firestore";
import { db } from "./firebase";

export interface SampleTask {
  id: string;        // Firestore 文档 ID
  title: string;
  category: string;
  completed: boolean;
}

// 取所有 sampleTasks
export async function fetchSampleTasksFirebase(): Promise<SampleTask[]> {
  try {
    const colRef = collection(db, "sampleTasks");
    const snapshot = await getDocs(colRef);

    const tasks: SampleTask[] = snapshot.docs.map((d) => {
      const data = d.data() as any;
      return {
        id: d.id,
        title: data.title ?? "",
        category: data.category ?? "",
        completed: !!data.completed,
      };
    });

    return tasks;
  } catch (error) {
    console.warn("fetchSampleTasksFirebase error:", error);
    throw error;
  }
}

// 根据 id 取单条
export async function fetchSampleTaskByIdFirebase(
  id: string
): Promise<SampleTask> {
  try {
    const docRef = doc(db, "sampleTasks", id);
    const snap = await getDoc(docRef);

    if (!snap.exists()) {
      throw new Error("Sample task not found");
    }

    const data = snap.data() as any;

    return {
      id: snap.id,
      title: data.title ?? "",
      category: data.category ?? "",
      completed: !!data.completed,
    };
  } catch (error) {
    console.warn("fetchSampleTaskByIdFirebase error:", error);
    throw error;
  }
}
