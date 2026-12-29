'use client';

import {useMemo, useState} from 'react';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {SUIT_LABELS, type TarotCard, type TarotSuit} from '@/content/tarot';
import {SuitGlyph} from '@/components/brand/Sigils';
import {triggerHaptic} from '@/lib/telegram';
import styles from './DeckBrowser.module.css';

type FilterKind = 'all' | TarotSuit;

export function DeckBrowser({cards, locale}: {cards: TarotCard[]; locale: Locale}) {
	const t = useTranslations('deckPage');
	const [filter, setFilter] = useState<FilterKind>('all');
	const [query, setQuery] = useState('');

	const filtered = useMemo(() => {
		const q = query.trim().toLowerCase();
		return cards.filter((card) => {
			if (filter !== 'all' && card.suit !== filter) return false;
			if (!q) return true;
			return (
				card.copy.name.toLowerCase().includes(q) ||
				card.copy.epithet.toLowerCase().includes(q) ||
				card.roman.toLowerCase() === q ||
				card.copy.keywords.some((kw) => kw.toLowerCase().includes(q))
			);
		});
	}, [cards, filter, query]);

	const filterTabs: Array<{id: FilterKind; label: string; suit?: TarotSuit}> = [
		{id: 'all', label: t('filterAll')},
		{id: 'major', label: t('filterMajor'), suit: 'major'},
		{id: 'wands', label: t('filterWands'), suit: 'wands'},
		{id: 'cups', label: t('filterCups'), suit: 'cups'},
		{id: 'swords', label: t('filterSwords'), suit: 'swords'},
		{id: 'pentacles', label: t('filterPentacles'), suit: 'pentacles'},
	];

	return (
		<div>
			<div className={styles.toolbar}>
				<div className={styles.filters} role="tablist" aria-label={t('title')}>
					{filterTabs.map((tab) => {
						const active = filter === tab.id;
						return (
							<button
								key={tab.id}
								type="button"
								role="tab"
								aria-selected={active}
								onClick={() => {
									setFilter(tab.id);
									triggerHaptic({type: 'selection'});
								}}
								className={`${styles.filterBtn} ${active ? styles.filterBtnActive : ''}`}
							>
								{tab.suit ? <SuitGlyph suit={tab.suit} size={14} /> : null}
								<span>{tab.label}</span>
							</button>
						);
					})}
				</div>

				<div className={styles.searchWrap}>
					<input
						type="search"
						value={query}
						onChange={(e) => setQuery(e.target.value)}
						placeholder={t('searchPlaceholder')}
						aria-label={t('searchPlaceholder')}
						className="field"
					/>
				</div>
			</div>

			<p className={`mono ${styles.countRow}`} aria-live="polite">
				{t('countLabel', {count: filtered.length})}
			</p>

			{filtered.length === 0 ? (
				<div className="panel">
					<p>{t('noResults')}</p>
				</div>
			) : (
				<div className={styles.grid}>
					{filtered.map((card) => (
						<Link
							key={card.slug}
							href={`/deck/${card.slug}`}
							className={`${styles.cardItem} plate-ticks`}
						>
							<div className={styles.plateWrap}>
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src={card.image}
									alt=""
									width={360}
									height={620}
									loading="lazy"
									className={`${styles.plateImg} pixelated`}
								/>
							</div>
							<div className={styles.cardBody}>
								<div className={styles.metaTop}>
									<span>{card.roman}</span>
									<span>{SUIT_LABELS[locale][card.suit]}</span>
								</div>
								<h2 className={styles.cardTitle}>{card.copy.name}</h2>
								<p className={styles.cardEpithet}>{card.copy.epithet}</p>
							</div>
						</Link>
					))}
				</div>
			)}
		</div>
	);
}
