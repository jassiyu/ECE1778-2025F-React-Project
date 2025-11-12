// TBD for Camera Feature
import { Pressable, Image, Text, StyleSheet } from "react-native";
// TODO: Import useState, Alert if needed
// TODO: Import camera-related hooks and functions from expo-image-picker
// TODO: Import app color constants

type Props = {
  // onCapture: callback to return the captured photo URI to parent
  onCapture: (uri: string) => void;
};

export default function CameraButton({ onCapture }: Props) {
  // TODO: useState to store captured image URI (for optional preview)

  // TODO: Setup camera permission using useCameraPermissions()

  const handlePress = async () => {
    // TODO: Ask for camera permission (request if not granted)
    // - Show alert if user denies

    // TODO: Launch camera using launchCameraAsync()
    // - Only allow image capture
    // - Return early if canceled

    // TODO: If successful, update local preview and call onCapture(uri)
  };

  return (
    <Pressable
      onPress={handlePress}
      style={styles.button}
    >
      {/* TODO: If imageUri exists, show <Image /> preview */}
      {/* Otherwise, show default text/button */}
      <Text style={styles.text}>Take Photo</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    // TODO: Style the camera button
    // e.g., backgroundColor, padding, borderRadius
  },
  text: {
    // TODO: Style text for the button label
  },
  preview: {
    // TODO: Style for image preview (width, height, borderRadius)
  },
});