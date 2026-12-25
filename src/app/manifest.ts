import type {MetadataRoute} from 'next';

export default function manifest(): MetadataRoute.Manifest {
	return {
		name: 'Arcanum — Tarot & AI Stargazer',
		short_name: 'Arcanum',
		description:
			'Trilingual Tarot Telegram Mini App and AI Stargazer with 78 engraved 1909 plates.',
		start_url: '/ru',
		display: 'standalone',
		background_color: '#0b090e',
		theme_color: '#0b090e',
		icons: [
			{
				src: '/icon-192.png',
				sizes: '192x192',
				type: 'image/png',
			},
			{
				src: '/icon-512.png',
				sizes: '512x512',
				type: 'image/png',
			},
		],
	};
}
