import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

export default function RootLayout() {
  return (
    <>
      <StatusBar style="auto" />
      <Stack
        screenOptions={{
          headerStyle: {
            backgroundColor: '#6366f1',
          },
          headerTintColor: '#fff',
          headerTitleStyle: {
            fontWeight: 'bold',
          },
        }}
      >
        <Stack.Screen 
          name="index" 
          options={{ title: 'Face Unlock Demo' }} 
        />
        <Stack.Screen 
          name="register" 
          options={{ title: 'Register Face' }} 
        />
        <Stack.Screen 
          name="unlock" 
          options={{ title: 'Unlock with Face' }} 
        />
        <Stack.Screen 
          name="info" 
          options={{ title: 'Your Information' }} 
        />
      </Stack>
    </>
  );
}

