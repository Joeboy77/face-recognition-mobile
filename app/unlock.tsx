import { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useRouter } from 'expo-router';
import { CameraView, CameraType } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import { captureImage, imageToBase64 } from '../utils/imageUtils';
import { verifyFace } from '../services/api';

export default function UnlockScreen() {
  const router = useRouter();
  const [facing, setFacing] = useState<CameraType>('front');
  const [permission, setPermission] = useState<{ granted: boolean } | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    checkCameraPermission();
  }, []);

  const checkCameraPermission = async () => {
    try {
      const { status } = await ImagePicker.getCameraPermissionsAsync();
      setPermission({ granted: status === 'granted' });
    } catch (error) {
      console.error('Error checking camera permission:', error);
      setPermission({ granted: false });
    }
  };

  const requestPermission = async () => {
    try {
      const { status } = await ImagePicker.requestCameraPermissionsAsync();
      setPermission({ granted: status === 'granted' });
      if (status !== 'granted') {
        Alert.alert('Permission Required', 'Camera permission is required to take photos');
      }
    } catch (error) {
      console.error('Error requesting camera permission:', error);
      Alert.alert('Error', 'Failed to request camera permission');
    }
  };

  if (permission === null) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <ActivityIndicator size="large" color="#6366f1" />
        <Text style={styles.message}>Checking permissions...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <View style={[styles.container, styles.centerContent]}>
        <Text style={styles.message}>We need your permission to use the camera</Text>
        <TouchableOpacity style={styles.button} onPress={requestPermission}>
          <Text style={styles.buttonText}>Grant Permission</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const handleCapture = async () => {
    try {
      const uri = await captureImage();
      if (uri) {
        await handleVerify(uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to capture image');
    }
  };

  const handlePickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.8,
      });

      if (!result.canceled && result.assets[0]) {
        await handleVerify(result.assets[0].uri);
      }
    } catch (error) {
      Alert.alert('Error', 'Failed to pick image');
    }
  };

  const handleVerify = async (imageUri: string) => {
    setLoading(true);

    try {
      const base64Image = await imageToBase64(imageUri);
      const result = await verifyFace(base64Image);

      if (result.success && result.user) {
        router.push({
          pathname: '/info',
          params: {
            userId: result.user.id.toString(),
            name: result.user.name || '',
            email: result.user.email || '',
            phone: result.user.phone || '',
            notes: result.user.notes || '',
            confidence: result.confidence?.toFixed(2) || '',
          },
        });
      } else {
        Alert.alert(
          'Verification Failed',
          'Face not recognized. Please make sure you are registered and try again.',
          [{ text: 'OK' }]
        );
      }
    } catch (error: any) {
      Alert.alert('Verification Failed', error.message || 'Failed to verify face');
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>Unlock with Face</Text>
        <Text style={styles.subtitle}>
          Position your face in the frame and capture to unlock your information
        </Text>

        <View style={styles.cameraContainer}>
          <CameraView style={styles.camera} facing={facing}>
            {loading && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color="#fff" />
                <Text style={styles.loadingText}>Verifying...</Text>
              </View>
            )}
            {!loading && (
              <>
                <View style={styles.cameraButtonContainer}>
                  <TouchableOpacity
                    style={styles.captureButton}
                    onPress={handleCapture}
                    disabled={loading}
                  >
                    <View style={styles.captureButtonInner} />
                  </TouchableOpacity>
                </View>
                <TouchableOpacity
                  style={styles.pickImageButton}
                  onPress={handlePickImage}
                  disabled={loading}
                >
                  <Text style={styles.pickImageText}>Choose from Gallery</Text>
                </TouchableOpacity>
              </>
            )}
          </CameraView>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  content: {
    flex: 1,
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginBottom: 24,
  },
  cameraContainer: {
    flex: 1,
    borderRadius: 12,
    overflow: 'hidden',
    backgroundColor: '#000',
  },
  camera: {
    flex: 1,
  },
  cameraButtonContainer: {
    flex: 1,
    justifyContent: 'flex-end',
    alignItems: 'center',
    paddingBottom: 30,
  },
  captureButton: {
    width: 70,
    height: 70,
    borderRadius: 35,
    backgroundColor: '#fff',
    justifyContent: 'center',
    alignItems: 'center',
  },
  captureButtonInner: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#6366f1',
  },
  pickImageButton: {
    alignSelf: 'center',
    padding: 12,
    marginTop: 10,
  },
  pickImageText: {
    color: '#fff',
    fontSize: 16,
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0, 0, 0, 0.7)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    color: '#fff',
    marginTop: 12,
    fontSize: 16,
  },
  message: {
    textAlign: 'center',
    paddingBottom: 10,
  },
  button: {
    backgroundColor: '#6366f1',
    padding: 12,
    borderRadius: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#fff',
    fontWeight: '600',
  },
  centerContent: {
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
});

