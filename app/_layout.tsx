// app/_layout.tsx
import { useEffect } from "react";
import { Stack } from "expo-router";
import { Provider } from "react-redux";
import { store } from "../store/store";
import { setTasks } from "../features/taskSlice";
import { loadTasks } from "../storage/taskStorage";
import { colors } from "../constants/colors";

export default function RootLayout() {
  useEffect(() => {
    loadTasks().then((a) => {
      store.dispatch(setTasks(a));
    });
  }, []);

  return (
    <Provider store={store}>
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.primary },
          headerTintColor: colors.white,
          headerTitleAlign: "center",
          headerBackTitle: "Back",
        }}
      >
        {/* Tabs group (Main + Weather) */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

        {/* Existing stack screens */}
        <Stack.Screen name="add-edit" options={{ title: "" }} />
        <Stack.Screen name="details/[id]" options={{ title: "Task Details" }} />
      </Stack>
    </Provider>
  );
}
