// CameraButton.tsx
// A button that opens the camera, captures a photo, and returns the URI to the parent.

import React, { useState } from "react";
import {
  Pressable,
  Image,
  Text,
  StyleSheet,
  Alert,
  View,
} from "react-native";
import * as ImagePicker from "expo-image-picker";

type Props = {
  // onCapture: callback to return the captured photo URI to parent
  onCapture: (uri: string) => void;
};

export default function CameraButton({ onCapture }: Props) {
  const [imageUri, setImageUri] = useState<string | null>(null);

  // Hook for camera permissions (from expo-image-picker)
  const [permission, requestPermission] = ImagePicker.useCameraPermissions();

  const handlePress = async () => {
    // 1. Ensure we have permission
    let hasPermission = permission?.granted;

    if (!hasPermission) {
      const { granted, canAskAgain } = await requestPermission();

      if (!granted) {
        // User denied permission
        if (!canAskAgain) {
          Alert.alert(
            "Camera Permission",
            "Camera access was denied. Please enable it in system settings to take photos."
          );
        } else {
          Alert.alert(
            "Camera Permission",
            "Camera access is required to attach photos to tasks."
          );
        }
        return;
      }

      hasPermission = granted;
    }

    if (!hasPermission) {
      return;
    }

    // 2. Launch the camera
    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });

    // 3. If user cancelled, do nothing
    if (result.canceled) {
      return;
    }

    // 4. Get the URI from the first asset
    const uri = result.assets[0]?.uri;
    if (!uri) {
      return;
    }

    // 5. Save locally for preview and pass back to parent
    setImageUri(uri);
    onCapture(uri);
  };

  return (
    <Pressable onPress={handlePress} style={styles.button}>
      <View style={styles.content}>
        {imageUri && (
          <Image source={{ uri: imageUri }} style={styles.preview} />
        )}
        <Text style={styles.text}>
          {imageUri ? "Retake Photo" : "Take Photo"}
        </Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: "#007AFF",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    alignSelf: "flex-start",
    marginTop: 8,
  },
  content: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  text: {
    color: "#FFFFFF",
    fontSize: 14,
    fontWeight: "600",
  },
  preview: {
    width: 32,
    height: 32,
    borderRadius: 6,
    backgroundColor: "#eee",
  },
});
