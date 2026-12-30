import type {ReactNode} from 'react';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {PixelType, type PixelTypeName} from '@/components/brand/PixelType';
import {PixelArrowIcon} from '@/components/brand/PixelIcons';
import styles from './PageHeader.module.css';

interface PageHeaderProps {
	locale: Locale;
	eyebrow?: ReactNode;
	title: string;
	typeName?: PixelTypeName;
	intro?: string;
	backHref?: string;
	backLabel?: string;
	aside?: ReactNode;
	centered?: boolean;
}

export function PageHeader({
	locale,
	eyebrow,
	title,
	typeName,
	intro,
	backHref,
	backLabel,
	aside,
	centered = false,
}: PageHeaderProps) {
	return (
		<header className={`${styles.header} ${centered ? styles.centered : ''}`}>
			{backHref && backLabel ? (
				<div className={styles.backRow}>
					<Link href={backHref} className="link-underline">
						<PixelArrowIcon direction="left" size={13} />
						<span>{backLabel}</span>
					</Link>
				</div>
			) : null}

			<div className={styles.masthead}>
				<div className={styles.copy}>
					{eyebrow ? <div className="eyebrow">{eyebrow}</div> : null}
					<div className={styles.titleWrap}>
						{typeName ? (
							<PixelType
								name={typeName}
								locale={locale}
								text={title}
								as="h1"
								className={centered ? styles.centeredMask : undefined}
							/>
						) : (
							<h1 className={styles.fallbackTitle}>{title}</h1>
						)}
					</div>
					{intro ? <p className={styles.intro}>{intro}</p> : null}
				</div>
				{aside ? <div className={styles.aside}>{aside}</div> : null}
			</div>
		</header>
	);
}
