import React, { useEffect, useMemo, useRef } from 'react';
import {
  View,
  Text,
  Image,
  StyleSheet,
  Dimensions,
 Animated,
  Easing,
  Pressable,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import { BlurView } from 'expo-blur';
import Svg, { Line } from 'react-native-svg';

import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';

import { RootStackParamList } from '../../App';
import { colors, fonts } from '../../assets/theme';

const { width, height } = Dimensions.get('window');

//
// NAVIGATION TYPE
//
type SplashNavProp = StackNavigationProp<
  RootStackParamList,
  'Splash'
>;

//
// 2x BIGGER LOGO
//
const LOGO_H = height * 0.54;
const LOGO_W = LOGO_H * 0.46;

//
// STAR SETTINGS
//
const STAR_COUNT = 34;

//
// LOWER = FEWER CONSTELLATIONS
//
const CONNECTION_DISTANCE = 72;

//
// STAR TYPE
//
type StarType = {
  x: number;
  y: number;
  size: number;
};

//
// CONSTELLATIONS
//
function Constellations({
  particles,
}: {
  particles: StarType[];
}) {
  const lines = [];

  for (let i = 0; i < particles.length; i++) {
    for (let j = i + 1; j < particles.length; j++) {
      const a = particles[i];
      const b = particles[j];

      const dx = a.x - b.x;
      const dy = a.y - b.y;

      const distance = Math.sqrt(
        dx * dx + dy * dy,
      );

      //
      // ONLY CONNECT NEARBY STARS
      //
      if (distance < CONNECTION_DISTANCE) {
        const opacity =
          (1 -
            distance /
              CONNECTION_DISTANCE) *
          0.18;

        lines.push(
          <Line
            key={`${i}-${j}`}
            x1={a.x}
            y1={a.y}
            x2={b.x}
            y2={b.y}
            stroke={`rgba(255,255,255,${opacity})`}
            strokeWidth={0.7}
          />,
        );
      }
    }
  }

  return (
    <Svg
      width={width}
      height={height}
      style={StyleSheet.absoluteFill}
      pointerEvents="none"
    >
      {lines}
    </Svg>
  );
}

//
// STAR
//
function FrostParticle({
  x,
  y,
  size = 2,
}: {
  x: number;
  y: number;
  size?: number;
}) {
  const driftX = useRef(
    new Animated.Value(0),
  ).current;

  const driftY = useRef(
    new Animated.Value(0),
  ).current;

  const opacity = useRef(
    new Animated.Value(
      0.2 + Math.random() * 0.45,
    ),
  ).current;

  const scale = useRef(
    new Animated.Value(1),
  ).current;

  useEffect(() => {
    Animated.loop(
      Animated.parallel([
        Animated.sequence([
          Animated.timing(driftX, {
            toValue:
              (Math.random() - 0.5) * 34,
            duration:
              6000 + Math.random() * 3000,
            easing:
              Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),

          Animated.timing(driftX, {
            toValue:
              (Math.random() - 0.5) * 34,
            duration:
              6000 + Math.random() * 3000,
            easing:
              Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),

        Animated.sequence([
          Animated.timing(driftY, {
            toValue:
              (Math.random() - 0.5) * 34,
            duration:
              6000 + Math.random() * 3000,
            easing:
              Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),

          Animated.timing(driftY, {
            toValue:
              (Math.random() - 0.5) * 34,
            duration:
              6000 + Math.random() * 3000,
            easing:
              Easing.inOut(Easing.sin),
            useNativeDriver: true,
          }),
        ]),

        //
        // TWINKLE
        //
        Animated.sequence([
          Animated.timing(opacity, {
            toValue: 0.95,
            duration: 2400,
            useNativeDriver: true,
          }),

          Animated.timing(opacity, {
            toValue: 0.2,
            duration: 2400,
            useNativeDriver: true,
          }),
        ]),
      ]),
    ).start();
  }, []);

  //
  // TAP INTERACTION
  //
  const pulse = () => {
    Animated.sequence([
      Animated.spring(scale, {
        toValue: 3,
        friction: 3,
        useNativeDriver: true,
      }),

      Animated.spring(scale, {
        toValue: 1,
        friction: 4,
        useNativeDriver: true,
      }),
    ]).start();
  };

  return (
    <Pressable
      onPress={pulse}
      style={{
        position: 'absolute',
        left: x - 18,
        top: y - 18,
        width: 36,
        height: 36,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <Animated.View
        style={[
          styles.particle,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            opacity,
            transform: [
              { translateX: driftX },
              { translateY: driftY },
              { scale },
            ],
          },
        ]}
      />
    </Pressable>
  );
}

//
// LOGO
//
function Logo() {
  const enterOp = useRef(
    new Animated.Value(0),
  ).current;

  const enterTy = useRef(
    new Animated.Value(24),
  ).current;

  const floatY = useRef(
    new Animated.Value(0),
  ).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(enterOp, {
        toValue: 1,
        duration: 850,
        delay: 250,
        useNativeDriver: true,
        easing: Easing.out(Easing.exp),
      }),

      Animated.timing(enterTy, {
        toValue: 0,
        duration: 850,
        delay: 250,
        useNativeDriver: true,
        easing: Easing.out(
          Easing.back(1.2),
        ),
      }),
    ]).start();

    //
    // FLOAT LOOP
    //
    Animated.loop(
      Animated.sequence([
        Animated.timing(floatY, {
          toValue: -14,
          duration: 2800,
          easing:
            Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),

        Animated.timing(floatY, {
          toValue: 0,
          duration: 2800,
          easing:
            Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ]),
    ).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.logoWrap,
        {
          opacity: enterOp,
          transform: [
            {
              translateY:
                Animated.add(
                  enterTy,
                  floatY,
                ),
            },
          ],
        },
      ]}
    >
      <Image
        source={require('../../assets/icon.png')}
        style={styles.logo}
        resizeMode="contain"
      />
    </Animated.View>
  );
}

//
// WORDMARK
//
function Wordmark() {
  const op = useRef(
    new Animated.Value(0),
  ).current;

  const ty = useRef(
    new Animated.Value(10),
  ).current;

  useEffect(() => {
    Animated.parallel([
      Animated.timing(op, {
        toValue: 1,
        duration: 650,
        delay: 700,
        useNativeDriver: true,
      }),

      Animated.timing(ty, {
        toValue: 0,
        duration: 650,
        delay: 700,
        easing:
          Easing.out(
            Easing.back(1.5),
          ),
        useNativeDriver: true,
      }),
    ]).start();
  }, []);

  return (
    <Animated.View
      style={[
        styles.wordmarkWrap,
        {
          opacity: op,
          transform: [
            { translateY: ty },
          ],
        },
      ]}
    >
      <Text style={styles.wordmark}>
        Break The Ice
      </Text>

      <Text style={styles.tagline}>
        text text
      </Text>
    </Animated.View>
  );
}

//
// LOADING BAR
//
function LoadingBar() {
  const progress = useRef(
    new Animated.Value(0),
  ).current;

  const wrapOp = useRef(
    new Animated.Value(0),
  ).current;

  useEffect(() => {
    Animated.sequence([
      Animated.delay(1000),

      Animated.parallel([
        Animated.timing(wrapOp, {
          toValue: 1,
          duration: 500,
          useNativeDriver: true,
        }),

        Animated.loop(
          Animated.sequence([
            Animated.timing(progress, {
              toValue: 1,
              duration: 2200,
              easing:
                Easing.inOut(
                  Easing.cubic,
                ),
              useNativeDriver: false,
            }),

            Animated.timing(progress, {
              toValue: 0,
              duration: 0,
              useNativeDriver: false,
            }),
          ]),
        ),
      ]),
    ]).start();
  }, []);

  const barWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ['0%', '100%'],
  });

  return (
    <Animated.View
      style={[
        styles.loaderWrap,
        { opacity: wrapOp },
      ]}
    >
      <BlurView
        intensity={30}
        tint="dark"
        style={styles.glassLoader}
      >
        <View style={styles.loaderTrack}>
          <Animated.View
            style={[
              styles.loaderFill,
              { width: barWidth },
            ]}
          />
        </View>
      </BlurView>

      <Text style={styles.loaderText}>
        LOADING
      </Text>
    </Animated.View>
  );
}

//
// SCREEN
//
export default function SplashScreen() {
  const navigation =
    useNavigation<SplashNavProp>();

  //
  // NAVIGATE TO LOGIN AFTER 5s
  //
  useEffect(() => {
    const timer = setTimeout(() => {
      navigation.replace('Login');
    }, 5000);

    return () =>
      clearTimeout(timer);
  }, []);

  //
  // RANDOM STARFIELD
  //
  const particles = useMemo(
    () =>
      Array.from({
        length: STAR_COUNT,
      }).map(() => ({
        x: Math.random() * width,
        y: Math.random() * height,
        size:
          Math.random() > 0.82
            ? 3
            : 2,
      })),
    [],
  );

  return (
    <LinearGradient
      colors={[
        '#0D1E36',
        '#07101E',
        '#040E1A',
      ]}
      locations={[0, 0.52, 1]}
      style={styles.container}
    >
      <Constellations
        particles={particles}
      />

      {particles.map((p, i) => (
        <FrostParticle
          key={i}
          x={p.x}
          y={p.y}
          size={p.size}
        />
      ))}

      <View style={styles.center}>
        <Logo />
        <Wordmark />
      </View>

      <LoadingBar />
    </LinearGradient>
  );
}

//
// STYLES
//
const styles = StyleSheet.create({
  container: {
    flex: 1,
    overflow: 'hidden',
    alignItems: 'center',
    justifyContent: 'center',
  },

  particle: {
    position: 'absolute',
    backgroundColor: colors.ice,
  },

  //
  // MOVED HIGHER
  //
  center: {
    alignItems: 'center',
    marginTop: -height * 0.12,
  },

  //
  // LOGO
  //
  logoWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 24,
  },

  logo: {
    width: LOGO_W,
    height: LOGO_H,
    zIndex: 2,
  },

  //
  // TEXT
  //
  wordmarkWrap: {
    alignItems: 'center',
    gap: 8,
    marginTop: -36,
  },

  wordmark: {
    fontFamily: fonts.display,
    fontSize: 34,
    letterSpacing: -0.8,
    color: colors.frost,
  },

  tagline: {
    fontFamily: fonts.bold,
    fontSize: 10,
    letterSpacing: 2.4,
    color: colors.slate,
  },

  //
  // LOADER
  //
  loaderWrap: {
    position: 'absolute',
    bottom: height * 0.18,
    alignItems: 'center',
    gap: 12,
  },

  glassLoader: {
    padding: 8,
    borderRadius: 999,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor:
      'rgba(255,255,255,0.08)',
  },

  loaderTrack: {
    width: 140,
    height: 6,
    backgroundColor:
      'rgba(189,216,240,0.08)',
    borderRadius: 999,
    overflow: 'hidden',
  },

  loaderFill: {
    height: '100%',
    borderRadius: 999,
    backgroundColor:
      'rgba(189,216,240,0.55)',
  },

  loaderText: {
    fontFamily: fonts.bold,
    fontSize: 9,
    letterSpacing: 2.4,
    color: colors.slate,
  },
});