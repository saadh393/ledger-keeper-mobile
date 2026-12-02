import { Easing } from 'react-native-reanimated';

export const fluidSpring = { damping: 26, stiffness: 260, mass: 1 };

export const standardEasing = Easing.bezier(0.2, 0, 0, 1);

export const messageMs = 200;
