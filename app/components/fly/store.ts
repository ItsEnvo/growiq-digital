// Shared scroll state: written by Backdrop on scroll, read by the 3D scene every frame.
// s is the fractional stop index (0 = first stop, N-1 = last).
export const fly = { s: 0, stops: 0 }

// Pointer state in normalized device coords (-1..1). `at` and `pulseAt` are scene-clock seconds.
export const pointer = { x: 0, y: 0, at: -99, touch: false, px: 0, py: 0, pulseAt: 0, pulseSeen: 0, clock: () => 0 }
