import { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { CameraView, useCameraPermissions } from 'expo-camera';
import * as ImagePicker from 'expo-image-picker';
import * as Location from 'expo-location';
import * as Notifications from 'expo-notifications';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
    shouldShowBanner: true,
    shouldShowList: true,
  }),
});

export default function HomeScreen() {
  const [status, setStatus] = useState('Ready to explore!');
  const [imageUri, setImageUri] = useState<string | null>(null);
  const [locationText, setLocationText] = useState('');
  const [loading, setLoading] = useState(false);
  const [showCamera, setShowCamera] = useState(false);

  const cameraRef = useRef<CameraView | null>(null);
  const [cameraPermission, requestCameraPermission] =
    useCameraPermissions();

  const openCamera = async () => {
    if (loading) return;

    try {
      setLoading(true);
      setStatus('Opening camera...');

      const permission = await requestCameraPermission();

      if (!permission.granted) {
        setStatus('Camera permission denied');
        Alert.alert('Permission required', 'Please allow camera access.');
        return;
      }

      setShowCamera(true);
      setStatus('Camera overlay ready!');
    } catch {
      setStatus('Camera error occurred');
      Alert.alert('Camera Error', 'Unable to open camera.');
    } finally {
      setLoading(false);
    }
  };

  const capturePhoto = async () => {
    if (!cameraRef.current || loading) return;

    try {
      setLoading(true);

      const photo = await cameraRef.current.takePictureAsync({
        quality: 0.8,
      });

      if (photo?.uri) {
        setImageUri(photo.uri);
        setShowCamera(false);
        setStatus('Photo captured with camera overlay!');
      }
    } catch {
      setStatus('Unable to capture photo');
      Alert.alert('Camera Error', 'Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const closeCamera = () => {
    setShowCamera(false);
    setStatus('Camera closed');
  };

  const openGallery = async () => {
    if (loading) return;

    try {
      setLoading(true);
      setStatus('Opening gallery...');

      const permission =
        await ImagePicker.requestMediaLibraryPermissionsAsync();

      if (!permission.granted) {
        setStatus('Gallery permission denied');
        Alert.alert('Permission required', 'Please allow gallery access.');
        return;
      }

      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        quality: 1,
      });

      if (!result.canceled) {
        setImageUri(result.assets[0].uri);
        setStatus('Image selected successfully!');
      } else {
        setStatus('Gallery selection cancelled');
      }
    } catch {
      setStatus('Gallery error occurred');
      Alert.alert('Gallery Error', 'Unable to open gallery.');
    } finally {
      setLoading(false);
    }
  };

  const getLocation = async () => {
    if (loading) return;

    try {
      setLoading(true);
      setStatus('Getting your location...');

      const permission =
        await Location.requestForegroundPermissionsAsync();

      if (!permission.granted) {
        setStatus('Location permission denied');
        Alert.alert('Permission required', 'Please allow location access.');
        return;
      }

      const position = await Location.getCurrentPositionAsync({});

      setLocationText(
        `Latitude: ${position.coords.latitude.toFixed(5)}\nLongitude: ${position.coords.longitude.toFixed(5)}`
      );

      setStatus('Location accessed successfully!');
    } catch {
      setStatus('Unable to get location');
      Alert.alert('Location Error', 'Please check GPS and try again.');
    } finally {
      setLoading(false);
    }
  };

  const sendNotification = async () => {
    if (loading) return;

    try {
      setLoading(true);
      setStatus('Checking notification permission...');

      const permission =
        await Notifications.requestPermissionsAsync();

      if (!permission.granted) {
        setStatus('Notification permission denied');
        Alert.alert(
          'Permission required',
          'Please allow notifications in your phone settings.'
        );
        return;
      }

      await Notifications.scheduleNotificationAsync({
        content: {
          title: 'Hello Preethi! 👋',
          body: 'Your test notification is working successfully!',
        },
        trigger: {
          type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
          seconds: 5,
        },
      });

      setStatus('Notification scheduled successfully!');
      Alert.alert('Success', 'Notification will arrive in 5 seconds!');
    } catch {
      setStatus('Notification error occurred');
      Alert.alert(
        'Notification Error',
        'Unable to schedule notification. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const features = [
    {
      title: 'Camera',
      icon: '📷',
      description: 'Capture photos with overlay',
      action: openCamera,
    },
    {
      title: 'Gallery',
      icon: '🖼️',
      description: 'Choose images',
      action: openGallery,
    },
    {
      title: 'Location',
      icon: '📍',
      description: 'Access GPS location',
      action: getLocation,
    },
    {
      title: 'Notifications',
      icon: '🔔',
      description: 'Receive alerts',
      action: sendNotification,
    },
  ];

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.heading}>Advanced Mobile App</Text>

      <Text style={styles.subtitle}>
        Explore advanced mobile features
      </Text>

      <View style={styles.banner}>
        <Text style={styles.bannerTitle}>Welcome Preethi!</Text>
        <Text style={styles.bannerText}>
          Discover powerful mobile features in one place.
        </Text>
      </View>

      {showCamera && (
        <View style={styles.cameraContainer}>
          <CameraView
            ref={cameraRef}
            style={styles.cameraPreview}
            facing="back"
          />

          <View style={styles.cameraOverlay}>
            <Text style={styles.overlayTitle}>
              ADVANCED MOBILE APP
            </Text>
            <Text style={styles.overlaySubtitle}>
              My Camera Experience
            </Text>
          </View>

          <View style={styles.cameraButtons}>
            <TouchableOpacity
              style={styles.captureButton}
              onPress={capturePhoto}
              disabled={loading}
            >
              <Text style={styles.buttonText}>📸 Capture Photo</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.closeButton}
              onPress={closeCamera}
              disabled={loading}
            >
              <Text style={styles.buttonText}>Close Camera</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      <Text style={styles.sectionTitle}>App Features</Text>

      {features.map((item) => (
        <TouchableOpacity
          key={item.title}
          style={[
            styles.card,
            (loading || showCamera) && styles.disabledCard,
          ]}
          onPress={item.action}
          disabled={loading || showCamera}
          activeOpacity={0.7}
        >
          <Text style={styles.icon}>{item.icon}</Text>

          <View style={styles.cardContent}>
            <Text style={styles.cardTitle}>{item.title}</Text>
            <Text style={styles.cardText}>{item.description}</Text>
          </View>

          <Text style={styles.arrow}>›</Text>
        </TouchableOpacity>
      ))}

      {loading && (
        <View style={styles.loadingBox}>
          <ActivityIndicator size="large" color="#3549A0" />
          <Text style={styles.loadingText}>Please wait...</Text>
        </View>
      )}

      {imageUri && (
        <View style={styles.imageContainer}>
          <Text style={styles.sectionTitle}>Selected Image</Text>
          <Image source={{ uri: imageUri }} style={styles.image} />
        </View>
      )}

      {locationText !== '' && (
        <View style={styles.statusBox}>
          <Text style={styles.statusTitle}>Your Location</Text>
          <Text style={styles.statusText}>{locationText}</Text>
        </View>
      )}

      <View style={styles.statusBox}>
        <Text style={styles.statusTitle}>App Status</Text>
        <Text style={styles.statusText}>{status}</Text>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#F3F5FF',
    padding: 20,
    paddingTop: 55,
  },
  heading: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#25347A',
  },
  subtitle: {
    fontSize: 15,
    color: '#666',
    marginTop: 8,
  },
  banner: {
    backgroundColor: '#3549A0',
    padding: 25,
    borderRadius: 18,
    marginTop: 25,
    marginBottom: 25,
  },
  bannerTitle: {
    color: 'white',
    fontSize: 23,
    fontWeight: 'bold',
  },
  bannerText: {
    color: 'white',
    fontSize: 14,
    marginTop: 10,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#25347A',
    marginBottom: 15,
  },
  card: {
    backgroundColor: 'white',
    padding: 18,
    borderRadius: 14,
    marginBottom: 13,
    flexDirection: 'row',
    alignItems: 'center',
    elevation: 3,
  },
  disabledCard: {
    opacity: 0.6,
  },
  cardContent: {
    flex: 1,
  },
  icon: {
    fontSize: 30,
    marginRight: 16,
  },
  cardTitle: {
    fontSize: 17,
    fontWeight: 'bold',
    color: '#222',
  },
  cardText: {
    fontSize: 13,
    color: '#777',
    marginTop: 4,
  },
  arrow: {
    marginLeft: 10,
    fontSize: 28,
    color: '#3549A0',
  },
  loadingBox: {
    alignItems: 'center',
    padding: 15,
  },
  loadingText: {
    color: '#3549A0',
    marginTop: 8,
    fontSize: 14,
  },
  cameraContainer: {
    height: 420,
    borderRadius: 18,
    overflow: 'hidden',
    marginBottom: 25,
    backgroundColor: '#222',
  },
  cameraPreview: {
    flex: 1,
  },
  cameraOverlay: {
    position: 'absolute',
    top: 15,
    left: 12,
    right: 12,
    backgroundColor: 'rgba(37,52,122,0.75)',
    padding: 14,
    borderRadius: 12,
    alignItems: 'center',
  },
  overlayTitle: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
  overlaySubtitle: {
    color: 'white',
    fontSize: 12,
    marginTop: 5,
  },
  cameraButtons: {
    position: 'absolute',
    bottom: 18,
    left: 10,
    right: 10,
    alignItems: 'center',
    gap: 10,
  },
  captureButton: {
    backgroundColor: '#3549A0',
    padding: 14,
    borderRadius: 25,
    width: '75%',
    alignItems: 'center',
  },
  closeButton: {
    backgroundColor: '#D84343',
    padding: 11,
    borderRadius: 22,
    width: '55%',
    alignItems: 'center',
  },
  buttonText: {
    color: 'white',
    fontSize: 15,
    fontWeight: 'bold',
  },
  imageContainer: {
    marginTop: 15,
  },
  image: {
    width: '100%',
    height: 250,
    borderRadius: 15,
    marginBottom: 15,
  },
  statusBox: {
    backgroundColor: '#E1E7FF',
    padding: 18,
    borderRadius: 14,
    marginTop: 12,
    marginBottom: 15,
  },
  statusTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#25347A',
  },
  statusText: {
    fontSize: 14,
    color: '#444',
    marginTop: 7,
  },
}); 