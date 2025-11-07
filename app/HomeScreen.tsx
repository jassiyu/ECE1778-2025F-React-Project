// app/HomeScreen.tsx
import React from 'react';
import { View, Text, FlatList, StyleSheet } from 'react-native';
import ActionButton from 'react-native-action-button';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { useActivities } from '../features/activities/activitiesContext';
import { Activity } from '../features/activities/activitiesTypes';
import { globalStyles } from '../constants/globalStyles';
import colors from '../constants/colors';

type NavProp = NativeStackNavigationProp<RootStackParamList, 'Home'>;

export default function HomeScreen() {
  const { activities } = useActivities();
  const navigation = useNavigation<NavProp>();

  // Render each task card
  const renderItem = ({ item }: { item: Activity }) => (
    <View style={[styles.taskCard, item.completed && styles.completed]}>
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.dates}>{item.startDate} → {item.endDate}</Text>
      <Text style={styles.priority}>Priority: {item.priority}</Text>
    </View>
  );

  return (
    <View style={globalStyles.container}>
      <Text style={globalStyles.title}>My Tasks</Text>

      <FlatList
        data={activities}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        ListEmptyComponent={<Text style={globalStyles.subtitle}>No tasks yet. Add one below!</Text>}
      />

      {/* Floating Add Button */}
      <ActionButton
        buttonColor={colors.primary}
        onPress={() => navigation.push('AddEditTask')}
        renderIcon={() => <Text style={styles.plus}>＋</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  taskCard: {
    backgroundColor: colors.accent,
    padding: 12,
    borderRadius: 8,
    marginVertical: 6,
  },
  completed: { opacity: 0.6, backgroundColor: colors.gray },
  title: { fontSize: 18, color: colors.background },
  dates: { fontSize: 14, color: colors.background },
  priority: { fontSize: 14, color: colors.background },
  plus: { fontSize: 24, color: 'white', fontWeight: 'bold' },
});
