// app/AppNavigator.tsx
// ------------------------------------------------------
// Defines the navigation stack for all screens.
// ------------------------------------------------------
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import HomeScreen from './HomeScreen';
import AddEditTaskScreen from './AddEditTaskScreen';
import TaskDetailsScreen from './TaskDetailsScreen';
import { RootStackParamList } from '../types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function AppNavigator() {
  return (
    <Stack.Navigator>
      <Stack.Screen name="Home" component={HomeScreen} options={{ title: 'Tasks' }} />
      <Stack.Screen name="AddEditTask" component={AddEditTaskScreen} options={{ title: 'Add / Edit Task' }} />
      <Stack.Screen name="TaskDetails" component={TaskDetailsScreen} options={{ title: 'Task Details' }} />
    </Stack.Navigator>
  );
}
