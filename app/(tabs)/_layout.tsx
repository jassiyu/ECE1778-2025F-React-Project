// app/(tabs)/_layout.tsx
import { Tabs } from "expo-router";
import { MaterialIcons, Entypo } from "@expo/vector-icons";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#4b6bfb",
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Main",
          tabBarIcon: ({ color, size }) => (
            <Entypo name="home" size={size} color={color} />
          ),
        }}
      />

      <Tabs.Screen
        name="weather"
        options={{
          title: "Weather",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="cloud" size={size} color={color} />
          ),
        }}
      />
    </Tabs>
  );
}