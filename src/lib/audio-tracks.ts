export interface AudioTrack {
	id: 'mystic-draw' | 'golden-horizon';
	title: string;
	src: string;
	durationSec: number;
}

export const AUDIO_ASSET_VERSION = '1';

export const AUDIO_TRACKS: readonly AudioTrack[] = [
	{
		id: 'mystic-draw',
		title: 'Mystic Draw',
		src: `/audio/mystic-draw.mp3?v=${AUDIO_ASSET_VERSION}`,
		durationSec: 128,
	},
	{
		id: 'golden-horizon',
		title: 'Golden Horizon',
		src: `/audio/golden-horizon.mp3?v=${AUDIO_ASSET_VERSION}`,
		durationSec: 171,
	},
] as const;

export function formatAudioTime(seconds: number): string {
	if (!Number.isFinite(seconds) || seconds < 0) return '0:00';
	const total = Math.floor(seconds);
	const mins = Math.floor(total / 60);
	const secs = total % 60;
	return `${mins}:${secs.toString().padStart(2, '0')}`;
}
