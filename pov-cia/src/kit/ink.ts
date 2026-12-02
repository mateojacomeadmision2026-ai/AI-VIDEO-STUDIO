// Shared drawing constants for the flat "monigote" style: thick black outline, flat colours.
export const INK = '#161616';
export const SW = 8; // main outline width at 1920x1080
export const FONT = "'Baloo 2', 'Inter', sans-serif";

export const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
export const ease = (t: number) => {
	const x = clamp(t);
	return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
};
export const easeOut = (t: number) => 1 - Math.pow(1 - clamp(t), 3);
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
// deterministic pseudo random in [0,1)
export const rnd = (seed: number) => {
	const x = Math.sin(seed * 127.1 + 311.7) * 43758.5453;
	return x - Math.floor(x);
};
