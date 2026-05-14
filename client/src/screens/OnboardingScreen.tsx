import React, { useRef, useState } from 'react';
import {
  View, Text, StyleSheet, Dimensions,
  TouchableOpacity, FlatList, Animated
} from 'react-native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RouteProp } from '@react-navigation/native';
import { RootStackParamList } from '../../App';
import { Snowflake } from "lucide-react-native";

type Props = {
  navigation: StackNavigationProp<RootStackParamList, 'Onboarding'>;
  route: RouteProp<RootStackParamList, 'Onboarding'>;
};

const { width, height } = Dimensions.get('window');

const slides = [
  {
    id: '1',
    title: 'Break the Ice',
    subtitle: 'Meet IB students anonymously',
    description: 'You are matched with someone who shares your interests. No names. No photos.',
    accent: '#4a90d9',
    bg: '#0d1b2a',
    symbol: '◈',
    symbolColor: '#a8d4f5',
  },
  {
    id: '2',
    title: 'Your Identity',
    subtitle: 'Stay anonymous',
    description: 'You get a randomly generated username. Nobody knows who you are until you choose to tell them.',
    accent: '#5eb8ff',
    bg: '#0a1628',
    symbol: '◈',
    symbolColor: '#5eb8ff',
  },
  {
    id: '3',
    title: 'Get Matched',
    subtitle: 'By what you love',
    description: 'Our algorithm connects you with someone who shares your IB subjects and interests. The more overlap, the better the match.',
    accent: '#7dd3fc',
    bg: '#0f1f35',
    symbol: '⬡',
    symbolColor: '#7dd3fc',
  },
  {
    id: '4',
    title: 'Play Together',
    subtitle: 'Break the silence',
    description: 'Song Association. Two Truths One Lie. Truth or Dare. Link Maze. Four games to get the conversation going.',
    accent: '#38bdf8',
    bg: '#0c1a2e',
    symbol: '▷',
    symbolColor: '#38bdf8',
  },
];

export default function OnboardingScreen({ navigation, route }: Props) {
  const { token, userId } = route.params;
  const [currentIndex, setCurrentIndex] = useState(0);
  const flatListRef = useRef<FlatList>(null);
  const scrollX = useRef(new Animated.Value(0)).current;

  const handleNext = () => {
    if (currentIndex < slides.length - 1) {
      flatListRef.current?.scrollToIndex({ index: currentIndex + 1 });
      setCurrentIndex(currentIndex + 1);
    } else {
      navigation.replace('Subjects', { token, userId });
    }
  };

  const handleSkip = () => {
    navigation.replace('Subjects', { token, userId });
  };

  const renderSlide = ({ item }: { item: typeof slides[0] }) => (
    <View style={[styles.slide, { backgroundColor: item.bg, width }]}>
      {/* background circles */}
      <View style={[styles.bgCircle1, { borderColor: item.accent + '15' }]} />
      <View style={[styles.bgCircle2, { borderColor: item.accent + '10' }]} />
      <View style={[styles.bgCircle3, { borderColor: item.accent + '08' }]} />

      {/* symbol */}
      <View style={styles.symbolContainer}>
        <Text style={[styles.symbol, { color: item.symbolColor }]}>{item.symbol}</Text>
        <View style={[styles.symbolGlow, { backgroundColor: item.accent + '20' }]} />
      </View>

      {/* text */}
      <View style={styles.textContainer}>
        <Text style={[styles.subtitle, { color: item.accent }]}>{item.subtitle}</Text>
        <Text style={styles.title}>{item.title}</Text>
        <View style={[styles.divider, { backgroundColor: item.accent }]} />
        <Text style={styles.description}>{item.description}</Text>
      </View>
    </View>
  );

  const renderDots = () => (
    <View style={styles.dotsContainer}>
      {slides.map((_, index) => {
        const inputRange = [
          (index - 1) * width,
          index * width,
          (index + 1) * width,
        ];
        const dotWidth = scrollX.interpolate({
          inputRange,
          outputRange: [8, 24, 8],
          extrapolate: 'clamp',
        });
        const opacity = scrollX.interpolate({
          inputRange,
          outputRange: [0.3, 1, 0.3],
          extrapolate: 'clamp',
        });
        return (
          <Animated.View
            key={index}
            style={[
              styles.dot,
              {
                width: dotWidth,
                opacity,
                backgroundColor: slides[currentIndex].accent,
              },
            ]}
          />
        );
      })}
    </View>
  );

  return (
    <View style={styles.container}>
      <Animated.FlatList
        ref={flatListRef}
        data={slides}
        renderItem={renderSlide}
        keyExtractor={item => item.id}
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={Animated.event(
          [{ nativeEvent: { contentOffset: { x: scrollX } } }],
          { useNativeDriver: false }
        )}
        onMomentumScrollEnd={e => {
          const index = Math.round(e.nativeEvent.contentOffset.x / width);
          setCurrentIndex(index);
        }}
        scrollEventThrottle={16}
      />

      {/* bottom controls */}
      <View style={[styles.controls, { backgroundColor: slides[currentIndex].bg }]}>
        {renderDots()}

        <View style={styles.buttons}>
          <TouchableOpacity style={styles.skipButton} onPress={handleSkip}>
            <Text style={styles.skipText}>Skip</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.nextButton, { backgroundColor: slides[currentIndex].accent }]}
            onPress={handleNext}
          >
            <Text style={styles.nextText}>
              {currentIndex === slides.length - 1 ? 'Get Started' : 'Next'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0d1b2a',
  },
  slide: {
    flex: 1,
    height,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingBottom: 160,
  },
  bgCircle1: {
    position: 'absolute',
    width: 400,
    height: 400,
    borderRadius: 200,
    borderWidth: 1,
    top: -80,
    right: -80,
  },
  bgCircle2: {
    position: 'absolute',
    width: 300,
    height: 300,
    borderRadius: 150,
    borderWidth: 1,
    bottom: 100,
    left: -60,
  },
  bgCircle3: {
    position: 'absolute',
    width: 200,
    height: 200,
    borderRadius: 100,
    borderWidth: 1,
    top: height * 0.3,
    right: 20,
  },
  symbolContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 48,
    position: 'relative',
  },
  symbol: {
    fontSize: 96,
    lineHeight: 110,
    zIndex: 1,
  },
  symbolGlow: {
    position: 'absolute',
    width: 160,
    height: 160,
    borderRadius: 80,
  },
  textContainer: {
    alignItems: 'flex-start',
    width: '100%',
  },
  subtitle: {
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 3,
    textTransform: 'uppercase',
    marginBottom: 8,
  },
  title: {
    fontSize: 40,
    fontWeight: '800',
    color: '#ffffff',
    lineHeight: 46,
    marginBottom: 16,
    letterSpacing: -1,
  },
  divider: {
    width: 40,
    height: 2,
    borderRadius: 1,
    marginBottom: 16,
  },
  description: {
    fontSize: 16,
    color: '#8ba3be',
    lineHeight: 26,
    fontWeight: '400',
  },
  controls: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    paddingHorizontal: 32,
    paddingBottom: 48,
    paddingTop: 24,
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 24,
  },
  dot: {
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  buttons: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  skipButton: {
    paddingVertical: 12,
    paddingHorizontal: 8,
  },
  skipText: {
    color: '#4a6a8a',
    fontSize: 15,
    fontWeight: '500',
  },
  nextButton: {
    paddingVertical: 16,
    paddingHorizontal: 40,
    borderRadius: 14,
  },
  nextText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});