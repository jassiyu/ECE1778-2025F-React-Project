import {
  View,
  StyleSheet,
  ViewProps,
  StyleProp,
  ViewStyle,
} from "react-native";
import { cardStyles as styles } from "../styles/cardStyles";

type Props = ViewProps & {
  style?: StyleProp<ViewStyle>;
};

export default function Card({ children, style, ...props }: Props) {
  return (
    <View style={[styles.card, style]} {...props}>
      {children}
    </View>
  );
}
