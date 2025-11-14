import * as Notifications from "expo-notifications";
import * as Device from "expo-device";

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: false,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

// Ask for permission once
export async function requestNotificationPermission() {
  if (Device.isDevice) {
    const { status } = await Notifications.getPermissionsAsync();
    if (status !== "granted") {
      const { status: newStatus } = await Notifications.requestPermissionsAsync();
      if (newStatus !== "granted") {
        alert("Permission denied for notifications.");
      }
    }
  }
}

// Daily 9AM reminder
export async function scheduleDailyReminder() {
  await Notifications.scheduleNotificationAsync({
    content: {
      title: "📌 Check Your Tasks",
      body: "You haven't checked your task list today!",
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.CALENDAR,
      hour: 9,
      minute: 0,
      repeats: true,
    }
  });
}

// Task-specific reminder
export async function scheduleTaskReminder(
  taskId: string,
  taskTitle: string,
  dueDate: Date,
  offsetMinutes: number
): Promise<string | null> {
  const fireDate = new Date(dueDate.getTime() - offsetMinutes * 60 * 1000);

  if (fireDate <= new Date()) {
    console.warn("Reminder time is in the past. Not scheduling.");
    return null;
  }

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: "⏰ Task Reminder",
      body: `${taskTitle} is due soon.`,
      data: { taskId },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: fireDate,
    }
  });

  return id;
}

// Cancel scheduled notification
export async function cancelReminder(reminderId: string) {
  try {
    await Notifications.cancelScheduledNotificationAsync(reminderId);
  } catch (error) {
    console.warn("Failed to cancel reminder:", error);
  }
}