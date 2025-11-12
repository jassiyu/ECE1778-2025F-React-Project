import { View, Text, StyleSheet } from "react-native";
import { useRouter, useLocalSearchParams } from "expo-router";
// TODO: Import useSelector and useDispatch from "react-redux"
import { useSelector, useDispatch } from "react-redux";
// TODO: Import deleteActivity, selectActivityById
import { deleteActivity, selectActivityById } from "../../features/tasks/taskSlice";
// TODO: Import type RootState and AppDispatch
import type { RootState, AppDispatch } from "../../store/store";
// TODO: Import globalStyles
import { globalStyles } from "../../styles/globalStyles";
// TODO: Import DetailsCard and ActionButton components
import DetailsCard from "../../components/TaskCard";
import ActionButton from "../../components/ActionButton";

export default function DetailsScreen() {
  const router = useRouter();
  const { id } = useLocalSearchParams();

  // TODO: Use useDispatch<AppDispatch>() to get dispatch function
  const dispatch = useDispatch<AppDispatch>();

  // TODO: Use useSelector to get the activity by ID
  // - Select from RootState, pass id as string
  // - If no id or not found, activity will be undefined
  const activityId = typeof id === "string" ? id : undefined;
  const activity = useSelector((state: RootState) =>
    activityId ? selectActivityById(state, activityId) : undefined
  );

  // TODO: Handle case when activity is not found
  // - Return a View with globalStyles.container
  // - Show "Activity Not Found" using globalStyles.headerText
  if (!activity){
    return(
      <View style={globalStyles.container}>
        <Text style={globalStyles.headerText}>Activity Not Found</Text>
      </View>
    );
  }

  const handleDelete = () => {
    // TODO: Dispatch deleteActivity
    dispatch(deleteActivity(activity.id));
    // TODO: Navigate back to Home ("/")
    router.push("/");
  };

  return (
    <View style={globalStyles.container}>
      {/* TODO: Display header text "Activity Details" using globalStyles.headerText */}
      {/* TODO: Render DetailsCard to show the current activity */}
      <Text style={globalStyles.headerText}>Activity Details</Text>
      <DetailsCard activity={activity}></DetailsCard>

      {/* TODO: Row of ActionButtons */}
      <View style={styles.buttons}>
        {/* TODO: Edit button */}
        {/* - variant="primary" */}
        {/* - navigates to "/add-edit?id=..." with the current activity */}
        {/* - use styles.button */}
        {/* - IMPORTANT: Include testID="edit-button" */}
        <ActionButton 
          variant="primary" 
          onPress={()=>router.push(`/add-edit?id=${activity.id}`)}
          style={styles.button}
          testID="edit-button"
        >Edit</ActionButton>

        {/* TODO: Delete button */}
        {/* - variant="danger" */}
        {/* - deletes activity and navigates back to Home */}
        {/* - use styles.button */}
        {/* - IMPORTANT: Include testID="delete-button" */}
        <ActionButton 
          variant="danger" 
          onPress={handleDelete} 
          style={styles.button}
          testID="delete-button"
        >Delete</ActionButton>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  // TODO: Row style for buttons
  buttons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 10,
    gap: 10,
  },
  // TODO: Individual button style
  button: {
    flex: 1,
  },
});
