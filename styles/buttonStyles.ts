import { StyleSheet } from "react-native";
import { colors } from "../constants/colors";

export const buttonStyles = StyleSheet.create({
  primary: {
    backgroundColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  primaryText: {
    color: colors.white,
    fontWeight: "600",
    fontSize: 16,
  },
  outline: {
    borderWidth: 1,
    borderColor: colors.primary,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  outlineText: {
    color: colors.primary,
    fontWeight: "600",
    fontSize: 16,
  },
  danger: {
    backgroundColor: colors.danger,
    paddingVertical: 14,
    borderRadius: 14,
    alignItems: "center",
  },
  dangerText: {
    color: colors.white,
    fontWeight: "600",
    fontSize: 16,
  },
    // Small Buttons (for TaskItem cards)
  smallPrimary: {
    backgroundColor: colors.primary,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: "center",
    minWidth: 70,
  },
  smallPrimaryText: {
    color: colors.white,
    fontWeight: "600",
    fontSize: 14,
  },
  smallDanger: {
    backgroundColor: colors.danger,
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: "center",
    minWidth: 70,
  },
  smallDangerText: {
    color: colors.white,
    fontWeight: "600",
    fontSize: 14,
  },
});