/** Работа с фото: выбор, сжатие, сохранение в локальное хранилище. */

import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import * as ImageManipulator from 'expo-image-manipulator';

export class PhotoPermissionError extends Error {
  constructor() {
    super('photo_permission');
    this.name = 'PhotoPermissionError';
  }
}

const MAX_WIDTH = 1600;
const QUALITY = 0.85;

async function requestGalleryPermission(): Promise<void> {
  const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
  if (status !== 'granted') throw new PhotoPermissionError();
}

async function requestCameraPermission(): Promise<void> {
  const { status } = await ImagePicker.requestCameraPermissionsAsync();
  if (status !== 'granted') throw new PhotoPermissionError();
}

async function compressAndSave(sourceUri: string): Promise<string> {
  const result = await ImageManipulator.manipulateAsync(
    sourceUri,
    [{ resize: { width: MAX_WIDTH } }],
    { compress: QUALITY, format: ImageManipulator.SaveFormat.JPEG },
  );

  const dir = `${FileSystem.documentDirectory}flowlab_images/`;
  const dirInfo = await FileSystem.getInfoAsync(dir);
  if (!dirInfo.exists) {
    await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  }

  const filename = `${Date.now()}_${Math.random().toString(36).slice(2, 8)}.jpg`;
  const destUri = `${dir}${filename}`;

  await FileSystem.copyAsync({ from: result.uri, to: destUri });
  return destUri;
}

export async function pickFromGallery(): Promise<string> {
  await requestGalleryPermission();
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ['images'],
    allowsEditing: true,
    quality: 1,
    selectionLimit: 1,
  });

  if (result.canceled || !result.assets?.[0]) {
    throw new Error('cancelled');
  }
  return compressAndSave(result.assets[0].uri);
}

export async function takePhoto(): Promise<string> {
  await requestCameraPermission();
  const result = await ImagePicker.launchCameraAsync({
    allowsEditing: true,
    quality: 1,
  });

  if (result.canceled || !result.assets?.[0]) {
    throw new Error('cancelled');
  }
  return compressAndSave(result.assets[0].uri);
}

export async function deleteImage(uri: string): Promise<void> {
  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (info.exists) {
      await FileSystem.deleteAsync(uri, { idempotent: true });
    }
  } catch {
    /* best-effort */
  }
}