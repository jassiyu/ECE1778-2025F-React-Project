// App.tsx
// ------------------------------------------------------
// Entry point for the Collaborative Task Manager.
// Wraps navigation inside ActivitiesProvider for global state.
// ------------------------------------------------------
import { NavigationContainer } from '@react-navigation/native';
import AppNavigator from './app/AppNavigator';
import { ActivitiesProvider } from './features/activities/activitiesContext';

export default function App() {
  return (
    <ActivitiesProvider>
      <NavigationContainer>
        <AppNavigator />
      </NavigationContainer>
    </ActivitiesProvider>
  );
}
