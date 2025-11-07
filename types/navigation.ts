// types/navigation.ts
export type RootStackParamList = {
  Home: undefined;
  //optional
  AddEditTask: { taskId?: string }; 
  TaskDetails: { taskId: string };
};
