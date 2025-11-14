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

// Daily 9AM reminder to open the app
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