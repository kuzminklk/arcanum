import type {TarotSuit} from '@/content/tarot/types';

export function AlchemicalMark({size = 28}: {size?: number}) {
	return (
		<svg
			width={size}
			height={size}
			viewBox="0 0 32 32"
			fill="none"
			aria-hidden="true"
			focusable="false"
		>
			<rect x="4" y="4" width="24" height="24" stroke="currentColor" strokeWidth="1" />
			<rect
				x="16"
				y="1.8"
				width="20.08"
				height="20.08"
				transform="rotate(45 16 1.8)"
				stroke="var(--accent)"
				strokeWidth="1"
			/>
			<circle cx="16" cy="16" r="6.5" stroke="currentColor" strokeWidth="1" />
			<path
				d="M17.8 11.4A4.9 4.9 0 1 0 17.8 20.6A3.9 3.9 0 1 1 17.8 11.4Z"
				fill="var(--accent)"
			/>
			<circle cx="19.2" cy="16" r="1.35" fill="currentColor" />
		</svg>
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
				marginBlock: '1.25rem',
			}}
		>
			<span style={{flex: 1, height: '1px', background: 'var(--line)'}} />
			<svg width="54" height="16" viewBox="0 0 54 16" fill="none">
				<circle cx="9" cy="8" r="2" stroke="currentColor" strokeWidth="1" />
				<path d="M27 1L33 8L27 15L21 8L27 1Z" stroke="currentColor" strokeWidth="1" />
				<circle cx="27" cy="8" r="1.8" fill="currentColor" />
				<circle cx="45" cy="8" r="2" stroke="currentColor" strokeWidth="1" />
			</svg>
			<span style={{flex: 1, height: '1px', background: 'var(--line)'}} />
		</div>
	);
}

export function SuitGlyph({suit, size = 16}: {suit: TarotSuit; size?: number}) {
	switch (suit) {
		case 'major':
			return (
				<svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
					<path
						d="M10 1.5L12.2 7.8L18.5 10L12.2 12.2L10 18.5L7.8 12.2L1.5 10L7.8 7.8L10 1.5Z"
						stroke="currentColor"
						strokeWidth="1.2"
					/>
					<circle cx="10" cy="10" r="1.6" fill="currentColor" />
				</svg>
			);
		case 'wands':
			return (
				<svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
					<path d="M10 18V5" stroke="currentColor" strokeWidth="1.3" />
					<path d="M10 2L13 6L10 8.5L7 6L10 2Z" stroke="currentColor" strokeWidth="1.2" />
					<path
						d="M10 11L13 8.8M10 13.5L7 11.3"
						stroke="currentColor"
						strokeWidth="1.1"
					/>
				</svg>
			);
		case 'cups':
			return (
				<svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
					<path
						d="M5 4H15V7.5C15 10.3 12.8 12.5 10 12.5C7.2 12.5 5 10.3 5 7.5V4Z"
						stroke="currentColor"
						strokeWidth="1.2"
					/>
					<path d="M10 12.5V17M6.5 17H13.5" stroke="currentColor" strokeWidth="1.2" />
				</svg>
			);
		case 'swords':
			return (
				<svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
					<path
						d="M10 2L11.6 4.5V13H8.4V4.5L10 2Z"
						stroke="currentColor"
						strokeWidth="1.2"
					/>
					<path
						d="M6 13H14M10 13V18M8.2 18H11.8"
						stroke="currentColor"
						strokeWidth="1.2"
					/>
				</svg>
			);
		case 'pentacles':
			return (
				<svg width={size} height={size} viewBox="0 0 20 20" fill="none" aria-hidden="true">
					<circle cx="10" cy="10" r="7.5" stroke="currentColor" strokeWidth="1.2" />
					<path
						d="M10 3.8L11.8 8.9H16.5L12.7 11.7L14.1 16.4L10 13.6L5.9 16.4L7.3 11.7L3.5 8.9H8.2L10 3.8Z"
						stroke="currentColor"
						strokeWidth="1"
					/>
				</svg>
			);
	}
}
