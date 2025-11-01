import * as ImagePicker from 'expo-image-picker';
import * as FileSystem from 'expo-file-system';

export const captureImage = async (): Promise<string | null> => {
  try {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      throw new Error('Camera permission not granted');
    }

    const result = await ImagePicker.launchCameraAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 0.8,
    });

    if (!result.canceled && result.assets[0]) {
      return result.assets[0].uri;
    }
    return null;
  } catch (error) {
    console.error('Error capturing image:', error);
    throw error;
  }
};

export const imageToBase64 = async (uri: string): Promise<string> => {
  try {
    let base64: string;
    
    try {
      base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: 'base64' as any,
      });
    } catch (error) {
      const response = await fetch(uri);
      const blob = await response.blob();
      const reader = new FileReader();
      
      base64 = await new Promise<string>((resolve, reject) => {
        reader.onloadend = () => {
          const result = reader.result as string;
          const base64Data = result.includes(',') ? result.split(',')[1] : result;
          resolve(base64Data);
        };
        reader.onerror = () => reject(new Error('Failed to read file'));
        reader.readAsDataURL(blob);
      });
    }

    return base64;
  } catch (error) {
    console.error('Error converting image to base64:', error);
    throw new Error('Failed to process image');
  }
};

