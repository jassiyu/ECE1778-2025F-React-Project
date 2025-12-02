// app/_layout.tsx
import { Stack } from "expo-router";
import { Provider } from "react-redux";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { store } from "../store/store";

import { useEffect } from "react";
import { setTasks } from "../features/taskSlice";
import { loadTasks } from "../storage/taskStorage";

export default function RootLayout() {
  // Load tasks on app start
  useEffect(() => {
    loadTasks().then((savedTasks) => {
      store.dispatch(setTasks(savedTasks));
    });
  }, []);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <Provider store={store}>
        <SafeAreaProvider>
          <Stack screenOptions={{ headerBackTitle: "Back" }}>
            {/* AUTH screens */}
            <Stack.Screen name="(auth)" options={{ headerShown: false }} />

            {/* MAIN TAB AREA */}
            <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

            {/* TASK PAGES */}
            <Stack.Screen name="add-edit" options={{ title: "Add Task" }} />
            <Stack.Screen name="details/[id]" options={{ title: "" }} />
          </Stack>
        </SafeAreaProvider>
      </Provider>
    </GestureHandlerRootView>
  );
}