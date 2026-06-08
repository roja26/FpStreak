import { useRouter } from 'expo-router';
import { useEffect } from 'react';
import { Image, StyleSheet, Text, View } from 'react-native';

export default function SplashScreen() {
  const router = useRouter();

  useEffect(() => {
    const timer = setTimeout(() => {
      // Go to login, not directly to tabs
      router.replace('/login' as any);
    }, 2000);
    return () => clearTimeout(timer);
  }, [router]);

  return (
    <View style={styles.container}>
      <View style={styles.fingerprintContainer}>
        <Image
          source={require('@/assets/images/logo.jpeg')}
          style={styles.fingerprintImage}
        />
      </View>
      <Text style={styles.title}>FpStreak</Text>
      <Text style={styles.subtitle}>Contactless Fingerphoto Capture</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#faf8f6',
  },
  fingerprintContainer: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#e0d1c9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 30,
  },
  fingerprintImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
    resizeMode: 'cover',
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#2c2c2c',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#8cc3c6',
  },
});