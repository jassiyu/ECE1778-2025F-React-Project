import { useEffect } from "react";
import { Stack } from "expo-router";
import { Provider } from "react-redux";
import { store } from "../store/store";
import { setTasks } from "../features/taskSlice";
import { loadTasks } from "../storage/taskStorage";
import { colors } from "../constants/colors";
import { requestNotificationPermission, scheduleDailyReminder } from "../Service/notification";

export default function RootLayout() {
  useEffect(() => {
    loadTasks().then(a => {
      store.dispatch(setTasks(a));
    });
  }, []);

  return (
    <Provider store={store}>
      <Stack
        screenOptions={
          {
            headerStyle: {backgroundColor: colors.primary},
            headerTintColor: colors.white,
            headerTitleStyle: {fontWeight: "bold"},
            headerTitleAlign: "center",
            headerBackTitle: "Back",
          }
        }
      >
        <Stack.Screen name="index" options={{title: "My Tasks"}} />
        <Stack.Screen name="add-edit" options={{title: ""}} />
        <Stack.Screen name="details/[id]" options={{title: "Task Details"}} />
      </Stack>
    </Provider>
  );
}
