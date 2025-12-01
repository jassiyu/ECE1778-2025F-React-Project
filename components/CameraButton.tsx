import React, { useState } from "react";
import { colors } from "../constants/colors";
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
  onCapture: (uri: string) => void;
};

export default function CameraButton({ onCapture }: Props) {
  const [imageUri, setImageUri] = useState<string | null>(null);

  // Camera permissions
  const [cameraPermission, requestCameraPermission] =
    ImagePicker.useCameraPermissions();

  // Media library permissions
  const [libraryPermission, requestLibraryPermission] =
    ImagePicker.useMediaLibraryPermissions();

  // --- TAKE PHOTO ---
  const handleTakePhoto = async () => {
    let hasPermission = cameraPermission?.granted;

    if (!hasPermission) {
      const { granted } = await requestCameraPermission();
      if (!granted) {
        Alert.alert(
          "Camera Permission",
          "Camera access is required to take photos."
        );
        return;
      }
      hasPermission = granted;
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.7,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setImageUri(uri);
      onCapture(uri);
    }
  };

  // --- PICK FROM LIBRARY ---
  const handlePickFromLibrary = async () => {
    let hasPermission = libraryPermission?.granted;

    if (!hasPermission) {
      const { granted } = await requestLibraryPermission();
      if (!granted) {
        Alert.alert(
          "Permission Needed",
          "Photo library access is required to attach images."
        );
        return;
      }
      hasPermission = granted;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 0.8,
    });

    if (!result.canceled) {
      const uri = result.assets[0].uri;
      setImageUri(uri);
      onCapture(uri);
    }
  };

  return (
    <View style={styles.row}>
      {/* Take Photo */}
      <Pressable onPress={handleTakePhoto} style={styles.button}>
        <View style={styles.content}>
          {imageUri && (
            <Image source={{ uri: imageUri }} style={styles.preview} />
          )}
          <Text style={styles.text}>
            {imageUri ? "Retake" : "Take Photo"}
          </Text>
        </View>
      </Pressable>

      {/* Attach From Library */}
      <Pressable
        onPress={handlePickFromLibrary}
        style={[styles.button, styles.secondary]}
      >
        <Text style={styles.text}>Attach Photo</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  button: {
    backgroundColor: colors.primary,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    alignSelf: "flex-start",
  },
  secondary: {
    backgroundColor: "#34C759",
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
  row: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10, // spacing between buttons
  },
});