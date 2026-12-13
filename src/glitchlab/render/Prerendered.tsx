import React from 'react';
import {Video} from '@remotion/media';
import {AbsoluteFill, getStaticFiles, staticFile} from 'remotion';

/**
 * Render cache for expensive shots (WebGL/three.js scenes, heavy shaders, particle systems).
 *
 * Software WebGL (no GPU in the render container) can cost 10x a 2D frame. Render such a shot once,
 * silent, to `public/<dir>/<file>` with scripts/agent/prerender.mjs, then every later render (preview,
 * 4K master, re-cuts that do not touch the shot) decodes the cached video instead of re-computing it.
 *
 * `file` should carry a signature of everything that changes the picture (shot params + scene code hash),
 * so an edited shot misses the cache and falls back to the live `children` until it is re-rendered.
 * The cached clip is silent: keep the shot's sound outside `Prerendered`.
 */
export const prerenderAvailable = (dir: string, file: string | undefined): boolean => {
	if (!file) return false;
	const name = `${dir}/${file}`;
	return getStaticFiles().some((f) => f.name === name);
};

export const Prerendered: React.FC<{dir: string; file?: string; children: React.ReactNode}> = ({dir, file, children}) => {
	if (!prerenderAvailable(dir, file)) return <>{children}</>;
	return (
		<AbsoluteFill>
			<Video src={staticFile(`${dir}/${file}`)} muted objectFit="fill" style={{width: '100%', height: '100%'}} />
		</AbsoluteFill>
	);
};
