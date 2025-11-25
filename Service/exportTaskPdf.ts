// Service/exportTaskPdf.ts
import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system/legacy";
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

async function buildHtml(task: Task): Promise<string> {
  let imageTag = "";

  if (task.imageUri) {
    try {
      // Read file as base64 using legacy API
      const base64 = await FileSystem.readAsStringAsync(task.imageUri, {
        encoding: "base64",
      });

      // Guess mime-type from extension (fallback to jpeg)
      let mime = "image/jpeg";
      const lower = task.imageUri.toLowerCase();
      if (lower.endsWith(".png")) mime = "image/png";
      else if (lower.endsWith(".jpg") || lower.endsWith(".jpeg"))
        mime = "image/jpeg";

      imageTag = `
        <div style="margin-top: 24px;">
          <h3 style="font-size: 16px; margin: 0 0 8px;">Attached Photo</h3>
          <img
            src="data:${mime};base64,${base64}"
            style="max-width: 100%; height: auto; border-radius: 8px; border: 1px solid #ccc;"
          />
        </div>
      `;
    } catch (err) {
      console.warn("Failed to embed image in PDF:", err);
    }
  }

  const due = formatDueDate(task.dueDate);

  const description = task.description
    ? task.description.replace(/\n/g, "<br />")
    : "No description";

  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8" />
        <title>Task: ${task.title}</title>
      </head>
      <body style="font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; padding: 24px; color: #111;">
        <h1 style="font-size: 24px; margin-bottom: 8px;">${task.title}</h1>

        <div style="font-size: 14px; margin-bottom: 16px; color: #555;">
          <div><strong>Status:</strong> ${task.completed ? "Completed" : "Ongoing"}</div>
          <div><strong>Priority:</strong> ${task.priority ?? "N/A"}</div>
          ${due ? `<div><strong>Due:</strong> ${due}</div>` : ""}
        </div>

        <h2 style="font-size: 18px; margin: 16px 0 8px;">Description</h2>
        <p style="font-size: 14px; line-height: 1.5; white-space: pre-wrap;">
          ${description}
        </p>

        ${imageTag}
      </body>
    </html>
  `;
}

export async function exportTaskToPdf(task: Task) {
  try {
    const html = await buildHtml(task);

    // 1. Generate PDF
    const { uri } = await Print.printToFileAsync({ html });

    // 2. Share via system sheet
    const canShare = await Sharing.isAvailableAsync();
    if (canShare) {
      await Sharing.shareAsync(uri, {
        dialogTitle: `Share Task as PDF: ${task.title}`,
        mimeType: "application/pdf",
      });
    } else {
      console.warn("Sharing is not available on this device.");
    }
  } catch (err) {
    console.warn("Failed to export task to PDF:", err);
  }
}
