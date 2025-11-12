import { useEffect } from "react";
import { Stack } from "expo-router";
import { Provider } from "react-redux";
import { store } from "../store/store";
import { setTasks } from "../features/tasks/taskSlice";
import { loadTasks } from "../storage/taskStorage";
import { colors } from "../constants/colors";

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
            // TODO: Configure header styling
            // - Use colors.primary for background
            // - Use colors.white for tint
            // - Bold fontWeight for title
            // - Center align the title
            // - Set back button text to "Back"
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
