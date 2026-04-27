import { Stack } from 'expo-router';

const BRAND = '#2DC4D4';

export default function DetailsLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        headerTintColor: BRAND,
        headerTitleStyle: { fontWeight: '700' },
        headerBackTitle: 'Back',
      }}
    />
  );
}
