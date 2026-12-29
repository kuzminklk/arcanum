import type {SpreadId, TarotSuit} from '@/content/tarot/types';

function PixelGrid({
	rows,
	size,
	palette,
}: {
	rows: string[];
	size: number;
	palette: Record<string, string>;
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

export function AlchemicalMark({size = 28}: {size?: number}) {
	const rows = [
		'................',
		'..gggggggggggg..',
		'.gddddddddddddg.',
		'.gda...yy...adg.',
		'.gd....yy....dg.',
		'.gd...yyyy...dg.',
		'.gd..yybbvy..dg.',
		'.gdyyybvvbyyydg.',
		'.gd..yybbvy..dg.',
		'.gd...yyyy...dg.',
		'.gd....yy....dg.',
		'.gd..y.yy.y..dg.',
		'.gdc..vvvv..cdg.',
		'.gddddddddddddg.',
		'..gggggggggggg..',
		'................',
	];
	return (
		<PixelGrid
			rows={rows}
			size={size}
			palette={{
				g: 'var(--accent)',
				d: 'var(--bg-raised)',
				y: 'var(--accent-bright)',
				b: 'var(--azure)',
				v: 'var(--fg-strong)',
				a: 'var(--sage)',
				c: 'var(--cinnabar)',
			}}
		/>
	);
}

export function AstrolabeDivider() {
	return (
		<div
			aria-hidden="true"
			style={{
				display: 'flex',
				alignItems: 'center',
				gap: '0.75rem',
				width: '100%',
				color: 'var(--accent-text)',
				marginBlock: '1rem',
			}}
		>
			<span style={{flex: 1, height: '1px', background: 'var(--line-strong)'}} />
			<svg width="48" height="12" viewBox="0 0 24 6" fill="none" shapeRendering="crispEdges">
				<rect x="0" y="2" width="2" height="2" fill="var(--azure)" />
				<rect x="5" y="2" width="1" height="2" fill="currentColor" />
				<rect x="10" y="2" width="4" height="2" fill="currentColor" />
				<rect x="11" y="0" width="2" height="6" fill="currentColor" />
				<rect x="11" y="2" width="2" height="2" fill="var(--fg-strong)" />
				<rect x="18" y="2" width="1" height="2" fill="currentColor" />
				<rect x="22" y="2" width="2" height="2" fill="var(--cinnabar)" />
			</svg>
			<span style={{flex: 1, height: '1px', background: 'var(--line-strong)'}} />
		</div>
	);
}

export function SpreadPixelIcon({spreadId, size = 22}: {spreadId: SpreadId; size?: number}) {
	const map: Record<SpreadId, {rows: string[]; accent: string}> = {
		daily: {
			accent: 'var(--accent-bright)',
			rows: [
				'.....a.....',
				'.....a.....',
				'..a..a..a..',
				'...a.a.a...',
				'....aaa....',
				'aaaaacaaaaa',
				'....aaa....',
				'...a.a.a...',
				'..a..a..a..',
				'.....a.....',
				'.....a.....',
			],
		},
		triad: {
			accent: 'var(--azure-text)',
			rows: [
				'...........',
				'.bbb.a.bbb.',
				'.b.b.a.b.b.',
				'.b.b.a.b.b.',
				'.b.b.a.b.b.',
				'.b.b.c.b.b.',
				'.b.b.a.b.b.',
				'.b.b.a.b.b.',
				'.b.b.a.b.b.',
				'.bbb.a.bbb.',
				'...........',
			],
		},
		crossroads: {
			accent: 'var(--sage-text)',
			rows: [
				'....aaa....',
				'....a.a....',
				'....aaa....',
				'aaa..a..aaa',
				'a.a.aca.a.a',
				'aaa..a..aaa',
				'....aaa....',
				'....a.a....',
				'....aaa....',
				'...........',
				'...........',
			],
		},
		verdict: {
			accent: 'var(--cinnabar-text)',
			rows: [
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
			],
		},
	};
	const def = map[spreadId];
	return (
		<PixelGrid
			rows={def.rows}
			size={size}
			palette={{
				a: 'currentColor',
				b: def.accent,
				c: 'var(--fg-strong)',
			}}
		/>
	);
}

export function SuitGlyph({suit, size = 16}: {suit: TarotSuit; size?: number}) {
	const glyphs: Record<TarotSuit, {rows: string[]; accent: string}> = {
		major: {
			accent: 'var(--accent-bright)',
			rows: ['...a...', '...a...', '.a.a.a.', 'aaabaaa', '.a.a.a.', '...a...', '...a...'],
		},
		wands: {
			accent: 'var(--cinnabar-text)',
			rows: ['...b...', '..bbb..', '...a...', '..aaa..', '...a...', '...a...', '..aaa..'],
		},
		cups: {
			accent: 'var(--azure-text)',
			rows: ['.aaaaa.', '.abbba.', '.abbba.', '..aaa..', '...a...', '...a...', '..aaa..'],
		},
		swords: {
			accent: 'var(--azure-text)',
			rows: ['...b...', '...b...', '...a...', '...a...', '.aaaaa.', '...a...', '..aaa..'],
		},
		pentacles: {
			accent: 'var(--sage-text)',
			rows: ['..aaa..', '.a...a.', 'a..b..a', 'a.bbb.a', 'a..b..a', '.a...a.', '..aaa..'],
		},
	};
	const g = glyphs[suit];
	return <PixelGrid rows={g.rows} size={size} palette={{a: 'currentColor', b: g.accent}} />;
}
