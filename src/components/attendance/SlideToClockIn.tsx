import React, { useRef, useState } from 'react';
import {
  Animated,
  LayoutChangeEvent,
  PanResponder,
  PanResponderInstance,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { ArrowRight } from 'lucide-react-native';
import { COLORS, FONTS, RADII } from '../../theme/tokens';

interface SlideToClockInProps {
  onComplete: () => void;
  disabled?: boolean;
  label?: string;
}

const HANDLE_SIZE = 48;
const TRACK_PADDING = 4;

export function SlideToClockIn({
  onComplete,
  disabled = false,
  label = 'Slide to Clock In →',
}: SlideToClockInProps) {
  const [trackWidth, setTrackWidth] = useState(260);
  const translateX = useRef<Animated.Value>(new Animated.Value(0)).current;
  const maxSlideRef = useRef<number>(200);
  const disabledRef = useRef<boolean>(disabled);
  const onCompleteRef = useRef<() => void>(onComplete);

  disabledRef.current = disabled;
  onCompleteRef.current = onComplete;
  maxSlideRef.current = Math.max(40, trackWidth - HANDLE_SIZE - TRACK_PADDING * 2);

  const panResponder = useRef<PanResponderInstance>(
    PanResponder.create({
      onStartShouldSetPanResponder: () => !disabledRef.current,
      onMoveShouldSetPanResponder: () => !disabledRef.current,
      onPanResponderTerminationRequest: () => false,
      onShouldBlockNativeResponder: () => true,
      onPanResponderMove: (_, gesture) => {
        const clamped = Math.max(0, Math.min(maxSlideRef.current, gesture.dx));
        translateX.setValue(clamped);
      },
      onPanResponderRelease: (_, gesture) => {
        const threshold = maxSlideRef.current * 0.72;
        if (gesture.dx >= threshold) {
          Animated.timing(translateX, {
            toValue: maxSlideRef.current,
            duration: 140,
            useNativeDriver: true,
          }).start(() => {
            onCompleteRef.current();
            translateX.setValue(0);
          });
        } else {
          Animated.spring(translateX, {
            toValue: 0,
            useNativeDriver: true,
            bounciness: 6,
          }).start();
        }
      },
      onPanResponderTerminate: () => {
        Animated.spring(translateX, {
          toValue: 0,
          useNativeDriver: true,
        }).start();
      },
    })
  ).current;

  const handleLayout = (e: LayoutChangeEvent) => {
    setTrackWidth(e.nativeEvent.layout.width);
  };

  return (
    <View
      onLayout={handleLayout}
      style={[styles.track, disabled && styles.trackDisabled]}
    >
      <Text style={styles.label} pointerEvents="none">
        {label}
      </Text>

      <Animated.View
        {...panResponder.panHandlers}
        style={[
          styles.handle,
          { transform: [{ translateX }] },
        ]}
      >
        <ArrowRight size={20} color={COLORS.navyDarkest} />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  track: {
    width: '100%',
    height: HANDLE_SIZE + TRACK_PADDING * 2,
    borderRadius: RADII.pill,
    backgroundColor: 'rgba(16, 185, 129, 0.16)',
    borderWidth: 1,
    borderColor: 'rgba(16, 185, 129, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: TRACK_PADDING,
    position: 'relative',
    overflow: 'hidden',
    userSelect: 'none' as any,
  },
  trackDisabled: {
    opacity: 0.5,
  },
  label: {
    fontFamily: FONTS.semibold,
    fontWeight: '600',
    fontSize: 14,
    color: COLORS.emerald,
    letterSpacing: 0.2,
  },
  handle: {
    position: 'absolute',
    left: TRACK_PADDING,
    width: HANDLE_SIZE,
    height: HANDLE_SIZE,
    borderRadius: HANDLE_SIZE / 2,
    backgroundColor: COLORS.emerald,
    alignItems: 'center',
    justifyContent: 'center',
    cursor: 'grab' as any,
  },
});
