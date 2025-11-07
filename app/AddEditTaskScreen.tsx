// app/AddEditTaskScreen.tsx
// ------------------------------------------------------
// Add or Edit a task with detailed inline input validation.
// Now includes inline warning messages instead of only alerts.
// ------------------------------------------------------

import React, { useState } from 'react';
import { View, Text, TextInput, Button, StyleSheet } from 'react-native';
import { useActivities } from '../features/activities/activitiesContext';
import { globalStyles } from '../constants/globalStyles';
import colors from '../constants/colors';
import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { RootStackParamList } from '../types/navigation';
import { v4 as uuidv4 } from 'uuid';

type RouteProps = RouteProp<RootStackParamList, 'AddEditTask'>;

export default function AddEditTaskScreen() {
  // Access navigation and context
  const { params } = useRoute<RouteProps>();
  const navigation = useNavigation();
  const { activities, dispatch } = useActivities();

  // Determine if editing existing task
  const editing = !!params?.taskId;
  const existing = activities.find((t) => t.id === params?.taskId);

  // Local state for inputs
  const [title, setTitle] = useState(existing?.title || '');
  const [description, setDescription] = useState(existing?.description || '');
  const [startDate, setStartDate] = useState(existing?.startDate || '');
  const [endDate, setEndDate] = useState(existing?.endDate || '');
  const [priority, setPriority] = useState(existing?.priority || 'low');

  // Inline warning state
  const [yearWarning, setYearWarning] = useState('');
  const [monthWarning, setMonthWarning] = useState('');
  const [dayWarning, setDayWarning] = useState('');

  // ------------------------------------------------------
  // Utility function: parse and validate date structure
  // ------------------------------------------------------
  function parseDate(str: string): Date | null {
    // Match YYYY-MM-DD
    const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(str);
    if (!match) {
      setYearWarning('⚠️ Invalid format. Use YYYY-MM-DD.');
      setMonthWarning('');
      setDayWarning('');
      return null;
    }

    const year = parseInt(match[1], 10);
    const month = parseInt(match[2], 10);
    const day = parseInt(match[3], 10);

    // Reset warnings
    setYearWarning('');
    setMonthWarning('');
    setDayWarning('');

    // Year range check
    if (year < 2025 || year > 2035) {
      setYearWarning(' Year must be between 2025 and 2035.');
      return null;
    }

    // Month range check
    if (month < 1 || month > 12) {
      setMonthWarning(' Month must be between 1 and 12.');
      return null;
    }

    // Compute valid days in month (handles leap years)
     const daysInMonth = new Date(year, month, 0).getDate();
    if (day < 1 || day > daysInMonth) {
      setDayWarning(` Invalid day for month. Max ${daysInMonth} days.`);
      return null;
    }

    return new Date(year, month - 1, day);
  }

  // ------------------------------------------------------
  // Main Save handler: performs all logical validation
  // ------------------------------------------------------
  const handleSave = () => {
    // --- Title ---
    if (!title.trim()) {
      setYearWarning('');
      setMonthWarning('');
      setDayWarning('');
      return alert('Task name is required.');
    }
    if (title.length > 100) return alert('Task name too long (max 100 chars).');

    // --- Parse Dates ---
    const start = parseDate(startDate);
    const end = parseDate(endDate);
    const today = new Date();

    // Abort if structural date validation failed
    if (!start || !end) return;

    // --- Date Logic ---
    if (start > end) return alert('End date must be after or equal to start date.');
    if (end < today) return alert('End date cannot be earlier than today.');

    const oneYearAgo = new Date(today.getFullYear() - 1, today.getMonth(), today.getDate());
    if (start < oneYearAgo)
      return alert('Start date cannot be more than one year in the past.');

    // --- Priority ---
    const validPriorities = ['low', 'medium', 'high'];
    if (!validPriorities.includes(priority.trim().toLowerCase()))
      return alert(`Priority must be one of: ${validPriorities.join(', ')}`);

    // --- Description ---
    if (description.length > 500) return alert('Description too long (max 500 chars).');

    // Construct new/updated task
    const newTask = {
      id: editing ? existing!.id : uuidv4(),
      title: title.trim(),
      description: description.trim(),
      startDate,
      endDate,
      priority: priority.trim().toLowerCase() as 'low' | 'medium' | 'high',
      completed: existing?.completed ?? false,
    };

    // Save and navigate
    dispatch({ type: editing ? 'UPDATE_ACTIVITY' : 'ADD_ACTIVITY', payload: newTask });
    navigation.push('Home' as never);
  };

  // ------------------------------------------------------
  // Render UI
  // ------------------------------------------------------
  return (
    <View style={globalStyles.container}>
      <Text style={globalStyles.title}>{editing ? 'Edit Task' : 'Add Task'}</Text>

      {/* Task title */}
      <TextInput
        style={styles.input}
        placeholder="Task Name"
        value={title}
        onChangeText={setTitle}
      />

      {/* Start Date */}
      <TextInput
        style={styles.input}
        placeholder="Start Date (YYYY-MM-DD)"
        value={startDate}
        onChangeText={(text) => {
          setStartDate(text);
          parseDate(text);
        }}
      />
      {yearWarning !== '' && <Text style={styles.warning}>{yearWarning}</Text>}
      {monthWarning !== '' && <Text style={styles.warning}>{monthWarning}</Text>}
      {dayWarning !== '' && <Text style={styles.warning}>{dayWarning}</Text>}

      {/* End Date */}
      <TextInput
        style={styles.input}
        placeholder="End Date (YYYY-MM-DD)"
        value={endDate}
        onChangeText={(text) => {
          setEndDate(text);
          parseDate(text);
        }}
      />
      {yearWarning !== '' && <Text style={styles.warning}>{yearWarning}</Text>}
      {monthWarning !== '' && <Text style={styles.warning}>{monthWarning}</Text>}
      {dayWarning !== '' && <Text style={styles.warning}>{dayWarning}</Text>}

      {/* Priority */}
      <TextInput
        style={styles.input}
        placeholder="Priority (low / medium / high)"
        value={priority}
        onChangeText={setPriority}
      />

      {/* Description */}
      <TextInput
        style={[styles.input, styles.multiline]}
        placeholder="Description (optional)"
        multiline
        value={description}
        onChangeText={setDescription}
      />

      {/* Save button */}
      <Button title="Save Task" onPress={handleSave} color={colors.primary} />
    </View>
  );
}

// ------------------------------------------------------
// Styles
// ------------------------------------------------------
const styles = StyleSheet.create({
  input: {
    borderWidth: 1,
    borderColor: colors.gray,
    borderRadius: 6,
    padding: 10,
    marginVertical: 8,
  },
  multiline: {
    height: 80,
    textAlignVertical: 'top',
  },
  warning: {
    color: 'red',
    fontSize: 13,
    marginBottom: 4,
    marginLeft: 4,
  },
});
