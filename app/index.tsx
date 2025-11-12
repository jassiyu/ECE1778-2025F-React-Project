import { View, FlatList, StyleSheet, Text } from "react-native";
import { useRouter } from "expo-router";
import { useSelector } from "react-redux";
import { selectTasks } from "../features/tasks/taskSlice";
import { globalStyles } from "../styles/globalStyles";
import TaskItem from "../components/TaskItem";
import PrimaryButton from "../components/PrimaryButton";

export default function HomeScreen() {
  const router = useRouter();
  const tasks = useSelector(selectTasks);

  return (
    <View style={globalStyles.container} testID="container">
      <Text style={globalStyles.headerText}>Task Manager</Text>

      <PrimaryButton onPress={() => router.push("/add-edit")}>
        Add New Task
      </PrimaryButton>

      <View style={styles.buttonSpacer} />

      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <TaskItem task={item} />
        )}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <Text style={globalStyles.emptyText}>No tasks yet. Tap above to add one!</Text>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  list: {
    paddingBottom: 20,
  },
  buttonSpacer: {
    height: 20,
  },
});