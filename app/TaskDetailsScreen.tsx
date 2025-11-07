// app/TaskDetailsScreen.tsx
// ------------------------------------------------------
// Displays all details for a single task,
// with actions to mark complete or delete.
// ------------------------------------------------------
import React from 'react';
import { View, Text, Button, StyleSheet, Alert } from 'react-native';
import { useRoute, RouteProp, useNavigation } from '@react-navigation/native';
import { RootStackParamList } from '../types/navigation';
import { useActivities } from '../features/activities/activitiesContext';
import { globalStyles } from '../constants/globalStyles';
import colors from '../constants/colors';

type RouteProps = RouteProp<RootStackParamList, 'TaskDetails'>;

export default function TaskDetailsScreen() {
  const { params } = useRoute<RouteProps>();
  const navigation = useNavigation();
  const { activities, dispatch } = useActivities();

  // Find task by ID
  const task = activities.find((t) => t.id === params.taskId);
  if (!task) {
    return (
      <View style={globalStyles.container}>
        <Text>Task not found.</Text>
      </View>
    );
  }

  // Toggle completion status
  const toggleComplete = () => {
    dispatch({ type: 'UPDATE_ACTIVITY', payload: { ...task, completed: !task.completed } });
    navigation.push('Home' as never);
  };

  // Delete task with confirmation
  const deleteTask = () => {
    Alert.alert('Confirm Delete', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: () => {
          dispatch({ type: 'DELETE_ACTIVITY', payload: task.id });
          navigation.push('Home' as never);
        },
      },
    ]);
  };

  return (
    <View style={globalStyles.container}>
      <Text style={globalStyles.title}>{task.title}</Text>
      <Text>Start: {task.startDate}</Text>
      <Text>End: {task.endDate}</Text>
      <Text>Priority: {task.priority}</Text>
      {task.description && <Text style={styles.desc}>{task.description}</Text>}
      <Text>Status: {task.completed ? '✅ Completed' : '❌ Incomplete'}</Text>

      {/* Action buttons */}
      <Button title={task.completed ? 'Mark Incomplete' : 'Mark Complete'} onPress={toggleComplete} color={colors.primary} />
      <View style={{ height: 8 }} />
      <Button title="Delete Task" onPress={deleteTask} color={colors.danger} />
    </View>
  );
}

const styles = StyleSheet.create({
  desc: { fontSize: 16, marginVertical: 10 },
});
