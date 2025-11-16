import { StyleSheet } from "react-native";
import { colors } from "../constants/colors";

export const globalStyles = StyleSheet.create({
  container: {
    flex: 1,
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: colors.background,
  },

  headerText: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.textPrimary,
    textAlign: "left",
    marginBottom: 20,
  },

  emptyText: {
    marginTop: 30,
    fontSize: 16,
    color: colors.textSecondary,
    textAlign: "center",
  },
});