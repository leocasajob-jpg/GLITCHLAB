import {theme} from '../theme';

/** Perspective camera and flat-shaded painter for explanatory scenes drawn on a 2D canvas (no WebGL).
 *  World units are free: x to the right, y away from the viewer, z up. Output is in 1920x1080 pixels. */
export type Vec3 = [number, number, number];
export type Rect = {x: number; y: number; w: number; h: number};
export type Camera = {pos: Vec3; yaw: number; pitch: number; f: number; rect: Rect};

export const FULL: Rect = {x: 0, y: 0, w: 1920, h: 1080};
export const clamp01 = (u: number) => Math.min(1, Math.max(0, u));
export const smooth = (u: number) => clamp01(u) ** 2 * (3 - 2 * clamp01(u));
export const mix = (a: number, b: number, u: number) => a + (b - a) * u;

/** Camera orbiting a target: elevation 0 = ground level, 90 = straight down (a plan view). */
export const orbitCamera = (target: Vec3, dist: number, elevationDeg: number, f: number, rect: Rect = FULL): Camera => {
	const e = (elevationDeg * Math.PI) / 180;
	return {pos: [target[0], target[1] - dist * Math.cos(e), target[2] + dist * Math.sin(e)], yaw: 0, pitch: -e, f, rect};
};

/** Camera space: right, up, depth. */
export const toCamera = (c: Camera, p: Vec3): Vec3 => {
	const dx = p[0] - c.pos[0], dy = p[1] - c.pos[1], dz = p[2] - c.pos[2];
	const sy = Math.sin(c.yaw), cy = Math.cos(c.yaw), sp = Math.sin(c.pitch), cp = Math.cos(c.pitch);
	const along = dx * sy + dy * cy;
	return [dx * cy - dy * sy, -along * sp + dz * cp, along * cp + dz * sp];
};
export const toScreen = (c: Camera, q: Vec3): [number, number] => [c.rect.x + c.rect.w / 2 + (c.f * q[0]) / q[2], c.rect.y + c.rect.h / 2 - (c.f * q[1]) / q[2]];
/** World point to 1920x1080 pixels. */
export const project = (c: Camera, p: Vec3): [number, number] => toScreen(c, toCamera(c, p));

/** Flat-shaded painter in perspective. Callers draw from the farthest to the nearest object.
 *  With `mask`, every colour is replaced by the last `ident(...)`: paint the subject '#ff00ff' and the rest '#000' to count
 *  the pixels of the subject that are really visible (scripts/production/verify-visibility.cjs). */
export const makePainter = (g: CanvasRenderingContext2D, cam: Camera, mask = false) => {
	let ident = '#000';
	const clip = (pts: Vec3[], closed: boolean): Vec3[] => {
		const near = 0.4, out: Vec3[] = [];
		const q = pts.map((p) => toCamera(cam, p));
		for (let i = 0; i < q.length; i++) {
			const a = q[i], last = i === q.length - 1;
			if (a[2] >= near) out.push(a);
			if (last && !closed) break;
			const b = q[last ? 0 : i + 1];
			if (a[2] >= near !== b[2] >= near) {
				const u = (near - a[2]) / (b[2] - a[2]);
				out.push([a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u, near]);
			}
		}
		return out;
	};
	const trace = (q: Vec3[]) => {
		g.beginPath();
		q.forEach((v, i) => (i ? g.lineTo(...toScreen(cam, v)) : g.moveTo(...toScreen(cam, v))));
	};
	const face = (pts: Vec3[], c: string) => {
		const q = clip(pts, true);
		if (q.length < 3) return;
		trace(q);
		g.closePath();
		g.fillStyle = mask ? ident : c;
		g.fill();
	};
	/** Width in world units, so lines thin out with distance; at least `min` px. */
	const line = (pts: Vec3[], c: string, w = 0.05, min = 1) => {
		const q = clip(pts, false);
		if (q.length < 2) return;
		trace(q);
		g.lineWidth = Math.max(min, (cam.f * w) / q[0][2]);
		g.strokeStyle = mask ? ident : c;
		g.stroke();
	};
	const front = (x: number, y: number, z: number, w: number, h: number, c: string) => cam.pos[1] < y && face([[x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h]], c);
	const top = (x: number, y: number, z: number, w: number, d: number, c: string) => cam.pos[2] > z && face([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], c);
	const side = (x: number, y: number, z: number, d: number, h: number, c: string) => face([[x, y, z], [x, y + d, z], [x, y + d, z + h], [x, y, z + h]], c);
	const box = (x: number, y: number, z: number, w: number, d: number, h: number, f: string, b = f, u = f) => {
		if (cam.pos[0] > x + w) side(x + w, y, z, d, h, b);
		if (cam.pos[0] < x) side(x, y, z, d, h, b);
		front(x, y, z, w, h, f);
		top(x, y, z + h, w, d, u);
	};
	/** Lettering lying on a surface that faces the viewer (y constant). */
	const sign = (str: string, x: number, y: number, z: number, h: number, c: string) => {
		if (mask || cam.pitch < -1.2 || cam.pos[1] >= y) return;
		const at = (px: number, pz: number) => toScreen(cam, toCamera(cam, [px, y, pz]));
		if (toCamera(cam, [x, y, z])[2] < 0.4) return;
		const o = at(x, z), r = at(x + 1, z), t = at(x, z + 1);
		g.save();
		g.transform(r[0] - o[0], r[1] - o[1], o[0] - t[0], o[1] - t[1], o[0], o[1]);
		g.font = `700 100px ${theme.font.sans}, sans-serif`;
		g.scale(h / 100, h / 100);
		g.textAlign = 'left';
		g.fillStyle = c;
		g.fillText(str, 0, 0);
		g.restore();
	};
	return {cam, face, line, front, top, side, box, sign, ident: (c: string) => (ident = c)};
};
export type Painter = ReturnType<typeof makePainter>;
