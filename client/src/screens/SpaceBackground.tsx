import React, { useEffect, useMemo, useRef } from 'react';
import {
  View,
  StyleSheet,
  Dimensions,
  Animated,
  Easing,
  Pressable,
} from 'react-native';

import { LinearGradient } from 'expo-linear-gradient';
import Svg, { Line } from 'react-native-svg';

import { colors } from '../../assets/theme';

const { width, height } = Dimensions.get('window');

const STAR_COUNT = 34;
const CONNECTION_DISTANCE = 72;

type StarType = {
  x: number;
  y: number;
  size: number;
};

//
// CONSTELLATION LINES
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

      const distance = Math.sqrt(dx * dx + dy * dy);

      if (distance < CONNECTION_DISTANCE) {
        const opacity =
          (1 - distance / CONNECTION_DISTANCE) * 0.18;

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
// STAR PARTICLE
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
// MAIN BACKGROUND
//
export default function SpaceBackground() {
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
        '#020412',
        '#081427',
        '#102542',
        '#1A3B5C',
        '#0B1B33',
        '#030611',
      ]}
      locations={[0, 0.18, 0.42, 0.62, 0.82, 1]}
      start={{ x: 0.2, y: 0 }}
      end={{ x: 0.8, y: 1 }}
      style={StyleSheet.absoluteFill}
    >
      {/* CONSTELLATIONS */}
      <Constellations particles={particles} />

      {/* STARS */}
      {particles.map((p, i) => (
        <FrostParticle
          key={i}
          x={p.x}
          y={p.y}
          size={p.size}
        />
      ))}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  particle: {
    position: 'absolute',
    backgroundColor: colors.ice,

    shadowColor: '#BFE9FF',
    shadowOffset: {
      width: 0,
      height: 0,
    },
    shadowOpacity: 0.9,
    shadowRadius: 6,

    elevation: 8,
  },
});