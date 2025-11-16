import { StyleSheet } from "react-native";
import { colors } from "../constants/colors";

export const cardStyles = StyleSheet.create({
  card: {
    backgroundColor: colors.card,
    padding: 16,
    borderRadius: 18,
    marginVertical: 10,
    shadowColor: colors.black,
    shadowOpacity: 0.06,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 2 },
    elevation: 2,
    borderWidth: 1,
    borderColor: colors.border,
  },

  innerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  innerContent: {
    flex: 1,
    flexDirection: "column",
    gap: 3,
  },

  actionColumn: {
    flexDirection: "column",
    justifyContent: "center",
    gap: 10,
    marginLeft: 12,
  },
});