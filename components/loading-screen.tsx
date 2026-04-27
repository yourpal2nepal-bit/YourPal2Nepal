import { useEffect, useRef } from 'react';
import { Animated, Easing, Image, StyleSheet, View } from 'react-native';

const BRAND = '#2DC4D4';
const LOGO_SIZE = 260;

export function LoadingScreen() {
  const revealWidth = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    Animated.timing(revealWidth, {
      toValue: LOGO_SIZE,
      duration: 1400,
      easing: Easing.inOut(Easing.ease),
      useNativeDriver: false,
    }).start();
  }, []);

  return (
    <View style={styles.container}>
      <View style={styles.logoWrapper}>

        {/* Ghost version — faint, always visible */}
        <Image
          source={require('../assets/images/logo.png')}
          style={styles.ghostLogo}
          resizeMode="contain"
        />

        {/* Solid version — revealed left to right */}
        <Animated.View style={[styles.revealClip, { width: revealWidth }]}>
          <Image
            source={require('../assets/images/logo.png')}
            style={styles.solidLogo}
            resizeMode="contain"
          />
        </Animated.View>

      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: BRAND,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logoWrapper: {
    width: LOGO_SIZE,
    height: LOGO_SIZE,
  },
  ghostLogo: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: LOGO_SIZE,
    height: LOGO_SIZE,
    opacity: 0.2,
  },
  revealClip: {
    position: 'absolute',
    top: 0,
    left: 0,
    height: LOGO_SIZE,
    overflow: 'hidden',
  },
  solidLogo: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: LOGO_SIZE,
    height: LOGO_SIZE,
  },
});
