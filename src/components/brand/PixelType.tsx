import type {CSSProperties} from 'react';
import type {Locale} from '@/i18n/routing';
import manifest from '@/content/pixel-type.json';
import styles from './PixelType.module.css';

export type PixelTypeName = keyof (typeof manifest)['ru'];

interface Entry {
	src: string;
	w: number;
	h: number;
	block: number;
	mobile?: {src: string; w: number; h: number; block: number};
}

interface PixelTypeProps {
	name: PixelTypeName;
	locale: Locale;
	text: string;
	as?: 'h1' | 'h2' | 'h3' | 'span' | 'div';
	id?: string;
	className?: string;
	stretch?: boolean;
}

/**
 * Renders a build-time 1-bit pixel-serif alpha mask via CSS mask-image
 * so a single PNG adopts Night Obsidian, Daylight Vellum, or gold color seamlessly.
 * Real text remains mounted in `.sr-only` and `aria-label` for SEO, selection, and screen readers.
 */
export function PixelType({
	name,
	locale,
	text,
	as: Tag = 'span',
	id,
	className = '',
	stretch = false,
}: PixelTypeProps) {
	const entry = (manifest[locale] as Record<string, Entry>)[name];
	if (!entry) {
		return (
			<Tag id={id} className={className}>
				{text}
			</Tag>
		);
	}

	const mobile = entry.mobile ?? entry;
	const cssVars = {
		'--pt-src': `url('${entry.src}')`,
		'--pt-w': `${entry.w}px`,
		'--pt-ar': `${entry.w} / ${entry.h}`,
		'--pt-m-src': `url('${mobile.src}')`,
		'--pt-m-w': `${mobile.w}px`,
		'--pt-m-ar': `${mobile.w} / ${mobile.h}`,
	} as CSSProperties;

	return (
		<Tag
			id={id}
			aria-label={text}
			className={`${styles.root} ${stretch ? styles.stretch : ''} ${className}`}
			style={cssVars}
		>
			<span className="sr-only">{text}</span>
			<span className={styles.ink} aria-hidden="true" />
		</Tag>
	);
}
