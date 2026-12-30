import {Link} from '@/i18n/navigation';
import {PixelDiagonalArrowIcon} from '@/components/brand/PixelIcons';
import styles from './CardPlate.module.css';

interface CardPlateProps {
	href: string;
	image: string;
	roman: string;
	name: string;
	suitLabel?: string;
	epithet?: string;
	variant?: 'compact' | 'codex';
}

export function CardPlate({
	href,
	image,
	roman,
	name,
	suitLabel,
	epithet,
	variant = 'codex',
}: CardPlateProps) {
	return (
		<Link
			href={href}
			className={`${styles.card} ${variant === 'compact' ? styles.compact : ''}`}
		>
			<div className={styles.plateWrap}>
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img
					src={image}
					alt=""
					width={360}
					height={620}
					loading="lazy"
					decoding="async"
					className={styles.plateImg}
				/>
			</div>
			<div className={styles.body}>
				<div className={styles.metaTop}>
					<span className={styles.roman}>{roman}</span>
					{suitLabel ? <span className={styles.suit}>{suitLabel}</span> : null}
				</div>
				<div className={styles.titleRow}>
					<h3 className={styles.title}>{name}</h3>
					<span className={styles.cornerCue} aria-hidden="true">
						<span>[</span>
						<PixelDiagonalArrowIcon size={10} />
						<span>]</span>
					</span>
				</div>
				{epithet ? <p className={styles.epithet}>{epithet}</p> : null}
			</div>
		</Link>
	);
}
