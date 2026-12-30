import type {TarotElement} from '@/content/tarot/types';

function PixelGrid({
	rows,
	size,
	palette,
	className,
}: {
	rows: string[];
	size: number;
	palette: Record<string, string>;
	className?: string;
}) {
	const h = rows.length;
	const w = rows[0]?.length ?? h;
	return (
		<svg
			width={size}
			height={size}
			viewBox={`0 0 ${w} ${h}`}
			fill="none"
			shapeRendering="crispEdges"
			aria-hidden="true"
			focusable="false"
			className={className}
		>
			{rows.flatMap((row, y) =>
				[...row].map((ch, x) => {
					const fill = palette[ch];
					if (!fill) return null;
					return <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={fill} />;
				}),
			)}
		</svg>
	);
}

interface IconProps {
	size?: number;
	className?: string;
}

export function PixelCardsIcon({size = 16, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor', b: 'var(--accent-text)'}}
			rows={[
				'..aaaaa....',
				'.a.....a...',
				'.a.b.b.aaa.',
				'.a....a...a',
				'.a.b..a.b.a',
				'.a....a...a',
				'.a....a.b.a',
				'.a....a...a',
				'..aaaa....a',
				'......a...a',
				'.......aaa.',
			]}
		/>
	);
}

export function PixelOrbIcon({size = 16, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor', b: 'var(--purple-text)'}}
			rows={[
				'...aaaaa...',
				'..a.....a..',
				'.a..bb...a.',
				'.a.b..b..a.',
				'.a.b.....a.',
				'.a.....b.a.',
				'..a.....a..',
				'...aaaaa...',
				'....aaa....',
				'..aaaaaaa..',
				'.aaaaaaaaa.',
			]}
		/>
	);
}

export function PixelSparkIcon({size = 16, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor', b: 'var(--accent-bright)'}}
			rows={[
				'.....a.....',
				'.....a.....',
				'....aaa....',
				'...a.a.a...',
				'..aaabaaa..',
				'aaaabbbaaaa',
				'..aaabaaa..',
				'...a.a.a...',
				'....aaa....',
				'.....a.....',
				'.....a.....',
			]}
		/>
	);
}

export function PixelMoonIcon({size = 16, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={[
				'....aaaa...',
				'..aaaaaa...',
				'.aaaa......',
				'.aaa.......',
				'aaa........',
				'aaa........',
				'aaa........',
				'.aaa.......',
				'.aaaa...a..',
				'..aaaaaaa..',
				'....aaaa...',
			]}
		/>
	);
}

export function PixelSunIcon({size = 16, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={[
				'.....a.....',
				'.a...a...a.',
				'..a.....a..',
				'....aaa....',
				'...aaaaa...',
				'aa.aaaaa.aa',
				'...aaaaa...',
				'....aaa....',
				'..a.....a..',
				'.a...a...a.',
				'.....a.....',
			]}
		/>
	);
}

export function PixelEyeIcon({size = 16, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor', b: 'var(--purple-text)'}}
			rows={[
				'...........',
				'...........',
				'...aaaaa...',
				'.aa.....aa.',
				'a...bbb...a',
				'a..bbabb..a',
				'a...bbb...a',
				'.aa.....aa.',
				'...aaaaa...',
				'...........',
				'...........',
			]}
		/>
	);
}

export function PixelScalesIcon({size = 16, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor', b: 'var(--accent-text)'}}
			rows={[
				'.....a.....',
				'.aaaaaaaaa.',
				'.b...a...b.',
				'b.b..a..b.b',
				'bbb..a..bbb',
				'.....a.....',
				'.....a.....',
				'.....a.....',
				'...aaaaa...',
				'..aaaaaaa..',
				'...........',
			]}
		/>
	);
}

export function PixelBookIcon({size = 16, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor', b: 'var(--accent-text)'}}
			rows={[
				'..aaaaaaa..',
				'.a.......a.',
				'.aa.bbb..a.',
				'.a.......a.',
				'.aa.bbb..a.',
				'.a.......a.',
				'.aa......a.',
				'.a.......a.',
				'.aaaaaaaaa.',
				'.a.......a.',
				'..aaaaaaa..',
			]}
		/>
	);
}

export function PixelCodexIcon({size = 16, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor', b: 'var(--purple-text)'}}
			rows={[
				'..aaaaaaa..',
				'.a.......a.',
				'.a...b...a.',
				'.a..bbb..a.',
				'.a.bbbbb.a.',
				'.a..bbb..a.',
				'.a...b...a.',
				'.a.......a.',
				'.a.bbbbb.a.',
				'.a.......a.',
				'..aaaaaaa..',
			]}
		/>
	);
}

export function PixelScrollIcon({size = 16, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={[
				'..aaaaaaa..',
				'.a.......a.',
				'.a.aaaaa.a.',
				'.a.......a.',
				'.a.aaaaa.a.',
				'.a.......a.',
				'.a.aaa...a.',
				'.a.......a.',
				'.aaaaaaaaa.',
				'a.......a..',
				'.aaaaaaa...',
			]}
		/>
	);
}

export function PixelGlobeIcon({size = 14, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={[
				'...aaaaa...',
				'.aa..a..aa.',
				'.a.a.a.a.a.',
				'a..a.a.a..a',
				'a..a.a.a..a',
				'aaaaaaaaaaa',
				'a..a.a.a..a',
				'a..a.a.a..a',
				'.a.a.a.a.a.',
				'.aa..a..aa.',
				'...aaaaa...',
			]}
		/>
	);
}

export function PixelShareIcon({size = 15, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={[
				'.....aaaaaa',
				'........aaa',
				'.......a.aa',
				'......a...a',
				'.aaa.a....a',
				'.a..a......',
				'.a.........',
				'.a.......a.',
				'.a.......a.',
				'.aaaaaaaaa.',
				'...........',
			]}
		/>
	);
}

export function PixelCopyIcon({size = 15, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={[
				'...aaaaaaa.',
				'...a.....a.',
				'...a.....a.',
				'.aaaaa...a.',
				'.a...a...a.',
				'.a...a...a.',
				'.a...aaaaa.',
				'.a.....a...',
				'.a.....a...',
				'.aaaaaaa...',
				'...........',
			]}
		/>
	);
}

export function PixelCheckIcon({size = 15, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={[
				'...........',
				'.........a.',
				'........aa.',
				'.......aa..',
				'.a....aa...',
				'.aa..aa....',
				'..aaaa.....',
				'...aa......',
				'...........',
				'...........',
				'...........',
			]}
		/>
	);
}

export function PixelResetIcon({size = 15, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={[
				'....aaaa...',
				'..aa....aa.',
				'.a........a',
				'a.....a....',
				'a....aaa...',
				'a..........',
				'.a........a',
				'..aa....aa.',
				'....aaaa...',
				'...........',
				'...........',
			]}
		/>
	);
}

export function PixelFlipIcon({size = 15, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={[
				'...a.......',
				'..aaa......',
				'.aaaaa.....',
				'...a.......',
				'...a...a...',
				'...a...a...',
				'.......a...',
				'.....aaaaa.',
				'......aaa..',
				'.......a...',
				'...........',
			]}
		/>
	);
}

export function PixelShuffleIcon({size = 15, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={[
				'........a..',
				'.aa....aaa.',
				'...a..a.a..',
				'....aa.....',
				'.....a.....',
				'....a.a....',
				'...a...a...',
				'.aa....aaa.',
				'........a..',
				'...........',
				'...........',
			]}
		/>
	);
}

export function PixelCloseIcon({size = 15, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={[
				'...........',
				'.aa.....aa.',
				'..aa...aa..',
				'...aa.aa...',
				'....aaa....',
				'...aa.aa...',
				'..aa...aa..',
				'.aa.....aa.',
				'...........',
				'...........',
				'...........',
			]}
		/>
	);
}

export function PixelDownloadIcon({size = 15, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={[
				'.....a.....',
				'.....a.....',
				'.....a.....',
				'..a..a..a..',
				'...a.a.a...',
				'....aaa....',
				'.....a.....',
				'...........',
				'.a.......a.',
				'.aaaaaaaaa.',
				'...........',
			]}
		/>
	);
}

export function PixelUploadIcon({size = 15, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={[
				'.....a.....',
				'....aaa....',
				'...a.a.a...',
				'..a..a..a..',
				'.....a.....',
				'.....a.....',
				'.....a.....',
				'...........',
				'.a.......a.',
				'.aaaaaaaaa.',
				'...........',
			]}
		/>
	);
}

export function PixelTrashIcon({size = 14, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={[
				'...aaaaa...',
				'.aaaaaaaaa.',
				'..a.....a..',
				'..a.a.a.a..',
				'..a.a.a.a..',
				'..a.a.a.a..',
				'..a.a.a.a..',
				'..a.....a..',
				'..aaaaaaa..',
				'...........',
				'...........',
			]}
		/>
	);
}

export function PixelArrowIcon({
	direction = 'right',
	size = 14,
	className,
}: IconProps & {direction?: 'left' | 'right' | 'down' | 'up'}) {
	const rowsByDir: Record<'left' | 'right' | 'down' | 'up', string[]> = {
		right: [
			'.....a.....',
			'......a....',
			'.......a...',
			'aaaaaaaaaa.',
			'.......a...',
			'......a....',
			'.....a.....',
		],
		left: [
			'.....a.....',
			'....a......',
			'...a.......',
			'.aaaaaaaaaa',
			'...a.......',
			'....a......',
			'.....a.....',
		],
		down: [
			'.....a.....',
			'.....a.....',
			'..a..a..a..',
			'...a.a.a...',
			'....aaa....',
			'.....a.....',
			'...........',
		],
		up: [
			'.....a.....',
			'....aaa....',
			'...a.a.a...',
			'..a..a..a..',
			'.....a.....',
			'.....a.....',
			'...........',
		],
	};
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={rowsByDir[direction]}
		/>
	);
}

export function PixelDiagonalArrowIcon({size = 13, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={[
				'..aaaaaaa',
				'.......aa',
				'......a.a',
				'.....a..a',
				'....a...a',
				'...a....a',
				'..a......',
				'.a.......',
				'.........',
			]}
		/>
	);
}

export function PixelElementIcon({
	element,
	size = 15,
	className,
}: IconProps & {element: TarotElement}) {
	const map: Record<TarotElement, {rows: string[]; accent: string}> = {
		fire: {
			accent: 'var(--accent-text)',
			rows: [
				'.....a.....',
				'....aaa....',
				'....a.a....',
				'...a...a...',
				'..a..b..a..',
				'..a.bbb.a..',
				'.a..bbb..a.',
				'.a...b...a.',
				'..aaaaaaa..',
			],
		},
		water: {
			accent: 'var(--purple-text)',
			rows: [
				'....a....',
				'...aaa...',
				'..a...a..',
				'.a..b..a.',
				'.a.bbb.a.',
				'a..bbb..a',
				'a...b...a',
				'.a.....a.',
				'..aaaaa..',
			],
		},
		air: {
			accent: 'var(--purple-text)',
			rows: [
				'.........',
				'.aaaaaa..',
				'.......a.',
				'.........',
				'bbbbbbbb.',
				'........b',
				'.........',
				'..aaaaa..',
				'.......a.',
			],
		},
		earth: {
			accent: 'var(--accent-text)',
			rows: [
				'....a....',
				'...aaa...',
				'..a...a..',
				'.a..b..a.',
				'a..bbb..a',
				'.a..b..a.',
				'..a...a..',
				'...aaa...',
				'....a....',
			],
		},
		spirit: {
			accent: 'var(--accent-bright)',
			rows: [
				'....a....',
				'....a....',
				'..a.a.a..',
				'...aba...',
				'aaabbbaaa',
				'...aba...',
				'..a.a.a..',
				'....a....',
				'....a....',
			],
		},
	};
	const def = map[element];
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor', b: def.accent}}
			rows={def.rows}
		/>
	);
}

export type WizardMood =
	| 'moon'
	| 'cards'
	| 'orb'
	| 'spark'
	| 'yes'
	| 'no'
	| 'conditional'
	| 'fire'
	| 'water'
	| 'air'
	| 'earth'
	| 'spirit';

export function PixelMusicIcon({size = 15, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor', b: 'var(--accent-text)'}}
			rows={[
				'....aaaaaaa',
				'....a.....a',
				'....abbbbba',
				'....a.....a',
				'....a.....a',
				'....a.....a',
				'..aaa...aaa',
				'.a..a..a..a',
				'.aaaa..aaaa',
				'..aa....aa.',
				'...........',
			]}
		/>
	);
}

export function PixelPlayIcon({size = 14, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={[
				'..aa.......',
				'..aaaa.....',
				'..aaaaaa...',
				'..aaaaaaaa.',
				'..aaaaaaaaa',
				'..aaaaaaaa.',
				'..aaaaaa...',
				'..aaaa.....',
				'..aa.......',
			]}
		/>
	);
}

export function PixelPauseIcon({size = 14, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={[
				'.aaa...aaa.',
				'.aaa...aaa.',
				'.aaa...aaa.',
				'.aaa...aaa.',
				'.aaa...aaa.',
				'.aaa...aaa.',
				'.aaa...aaa.',
				'.aaa...aaa.',
				'.aaa...aaa.',
			]}
		/>
	);
}

export function PixelPrevTrackIcon({size = 14, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={[
				'.aa......a.',
				'.aa....aaa.',
				'.aa..aaaaa.',
				'.aa.aaaaaa.',
				'.aaaaaaaaa.',
				'.aa.aaaaaa.',
				'.aa..aaaaa.',
				'.aa....aaa.',
				'.aa......a.',
			]}
		/>
	);
}

export function PixelNextTrackIcon({size = 14, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor'}}
			rows={[
				'.a......aa.',
				'.aaa....aa.',
				'.aaaaa..aa.',
				'.aaaaaa.aa.',
				'.aaaaaaaaa.',
				'.aaaaaa.aa.',
				'.aaaaa..aa.',
				'.aaa....aa.',
				'.a......aa.',
			]}
		/>
	);
}

export function PixelVolumeIcon({size = 14, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor', b: 'var(--accent-text)'}}
			rows={[
				'.....a.....',
				'....aa...b.',
				'...aaa....b',
				'.aaaaa.b..b',
				'.aaaaa..b.b',
				'.aaaaa.b..b',
				'...aaa....b',
				'....aa...b.',
				'.....a.....',
			]}
		/>
	);
}

export function PixelMuteIcon({size = 14, className}: IconProps) {
	return (
		<PixelGrid
			size={size}
			className={className}
			palette={{a: 'currentColor', b: 'var(--purple-text)'}}
			rows={[
				'.....a.....',
				'....aa.....',
				'...aaa.b..b',
				'.aaaaa..bb.',
				'.aaaaa..bb.',
				'.aaaaa..bb.',
				'...aaa.b..b',
				'....aa.....',
				'.....a.....',
			]}
		/>
	);
}

export function PixelMoodIcon({mood, size = 18}: {mood: WizardMood; size?: number}) {
	switch (mood) {
		case 'cards':
			return <PixelCardsIcon size={size} />;
		case 'orb':
			return <PixelOrbIcon size={size} />;
		case 'spark':
		case 'yes':
			return <PixelSparkIcon size={size} />;
		case 'no':
			return <PixelMoonIcon size={size} />;
		case 'conditional':
			return <PixelScalesIcon size={size} />;
		case 'fire':
		case 'water':
		case 'air':
		case 'earth':
		case 'spirit':
			return <PixelElementIcon element={mood} size={size} />;
		default:
			return <PixelMoonIcon size={size} />;
	}
}
