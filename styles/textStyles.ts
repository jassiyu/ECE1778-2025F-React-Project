import { StyleSheet } from "react-native";
import { colors } from "../constants/colors";

export const textStyles = StyleSheet.create({
  h1: {
    fontSize: 26,
    fontWeight: "700",
    color: colors.textPrimary,
  },
  h2: {
    fontSize: 22,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  h3: {
    fontSize: 18,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  body: {
    fontSize: 16,
    color: colors.textPrimary,
  },
  bodyLight: {
    fontSize: 15,
    color: colors.textSecondary,
  },
  caption: {
    fontSize: 13,
    color: colors.textSecondary,
  },
});