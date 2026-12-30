import {Link} from '@/i18n/navigation';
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
			className={`${styles.card} ${variant === 'compact' ? styles.compact : ''} plate-ticks`}
		>
			<div className={styles.plateWrap}>
				{/* eslint-disable-next-line @next/next/no-img-element */}
				<img
					src={image}
					alt=""
					width={360}
					height={620}
					loading="lazy"
					className={`${styles.plateImg} pixelated`}
				/>
			</div>
			<div className={styles.body}>
				<div className={styles.metaTop}>
					<span className={styles.roman}>{roman}</span>
					{suitLabel ? <span className={styles.suit}>{suitLabel}</span> : null}
				</div>
				<h3 className={styles.title}>{name}</h3>
				{epithet ? <p className={styles.epithet}>{epithet}</p> : null}
			</div>
		</Link>
	);
}
