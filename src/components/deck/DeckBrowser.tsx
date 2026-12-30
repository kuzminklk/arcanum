'use client';

import {useEffect, useMemo, useRef, useState} from 'react';
import {useTranslations} from 'next-intl';
import {useRouter} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {
	ELEMENT_LABELS,
	SUIT_LABELS,
	type TarotCard,
	type TarotElement,
	type TarotSuit,
} from '@/content/tarot';
import {SuitGlyph} from '@/components/brand/Sigils';
import {PixelElementIcon, PixelResetIcon, PixelShuffleIcon} from '@/components/brand/PixelIcons';
import {CardPlate} from '@/components/ui/CardPlate';
import {triggerHaptic} from '@/lib/telegram';
import styles from './DeckBrowser.module.css';

type SuitFilter = 'all' | TarotSuit;
type ElementFilter = 'all' | TarotElement;

const ELEMENTS: TarotElement[] = ['fire', 'water', 'air', 'earth'];

export function DeckBrowser({cards, locale}: {cards: TarotCard[]; locale: Locale}) {
	const t = useTranslations('deckPage');
	const router = useRouter();
	const searchInputRef = useRef<HTMLInputElement>(null);
	const [suitFilter, setSuitFilter] = useState<SuitFilter>('all');
	const [elementFilter, setElementFilter] = useState<ElementFilter>('all');
	const [query, setQuery] = useState('');

	// Desktop `/` shortcut focuses the Codex search bar smoothly
	useEffect(() => {
		const onKey = (e: KeyboardEvent) => {
			if (
				e.key === '/' &&
				document.activeElement?.tagName !== 'INPUT' &&
				document.activeElement?.tagName !== 'TEXTAREA'
			) {
				e.preventDefault();
				searchInputRef.current?.focus();
			}
		};
		document.addEventListener('keydown', onKey);
		return () => document.removeEventListener('keydown', onKey);
	}, []);

	const hasActiveFilters =
		suitFilter !== 'all' || elementFilter !== 'all' || query.trim().length > 0;

	const filtered = useMemo(() => {
		const q = query.trim().toLowerCase();
		return cards.filter((card) => {
			if (suitFilter !== 'all' && card.suit !== suitFilter) return false;
			if (elementFilter !== 'all' && card.element !== elementFilter) return false;
			if (!q) return true;
			return (
				card.copy.name.toLowerCase().includes(q) ||
				card.copy.epithet.toLowerCase().includes(q) ||
				card.roman.toLowerCase() === q ||
				card.copy.keywords.some((kw) => kw.toLowerCase().includes(q))
			);
		});
	}, [cards, suitFilter, elementFilter, query]);

	const filterTabs: Array<{id: SuitFilter; label: string; suit?: TarotSuit}> = [
		{id: 'all', label: t('filterAll')},
		{id: 'major', label: t('filterMajor'), suit: 'major'},
		{id: 'wands', label: t('filterWands'), suit: 'wands'},
		{id: 'cups', label: t('filterCups'), suit: 'cups'},
		{id: 'swords', label: t('filterSwords'), suit: 'swords'},
		{id: 'pentacles', label: t('filterPentacles'), suit: 'pentacles'},
	];

	const handleResetFilters = () => {
		setSuitFilter('all');
		setElementFilter('all');
		setQuery('');
		triggerHaptic({type: 'selection'});
	};

	const handleOpenRandom = () => {
		const pool = filtered.length > 0 ? filtered : cards;
		const buf = new Uint32Array(1);
		crypto.getRandomValues(buf);
		const picked = pool[buf[0] % pool.length];
		triggerHaptic({type: 'impact', style: 'medium'});
		router.push(`/deck/${picked.slug}`);
	};

	return (
		<div>
			<div className={styles.toolbar}>
				<div className={styles.filters} role="tablist" aria-label={t('title')}>
					{filterTabs.map((tab) => {
						const active = suitFilter === tab.id;
						return (
							<button
								key={tab.id}
								type="button"
								role="tab"
								aria-selected={active}
								onClick={() => {
									setSuitFilter(tab.id);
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

				<div className={styles.searchGroup}>
					<div className={styles.searchWrap}>
						<input
							ref={searchInputRef}
							type="search"
							value={query}
							onChange={(e) => setQuery(e.target.value)}
							onKeyDown={(e) => {
								if (e.key === 'Escape' && query) {
									setQuery('');
								}
							}}
							placeholder={t('searchPlaceholder')}
							aria-label={t('searchPlaceholder')}
							className="field"
						/>
					</div>
					<button
						type="button"
						onClick={handleOpenRandom}
						className="btn btn-purple btn--sm"
					>
						<PixelShuffleIcon size={14} />
						<span>{t('randomCardBtn')}</span>
					</button>
				</div>
			</div>

			<div className={styles.subBar}>
				<div
					className={styles.elementFilters}
					role="group"
					aria-label={t('elementFilterLabel')}
				>
					<button
						type="button"
						onClick={() => {
							setElementFilter('all');
							triggerHaptic({type: 'selection'});
						}}
						className={`${styles.elBtn} ${elementFilter === 'all' ? styles.elBtnActive : ''}`}
					>
						{t('elementAll')}
					</button>
					{ELEMENTS.map((el) => {
						const active = elementFilter === el;
						return (
							<button
								key={el}
								type="button"
								onClick={() => {
									setElementFilter(active ? 'all' : el);
									triggerHaptic({type: 'selection'});
								}}
								className={`${styles.elBtn} ${active ? styles.elBtnActive : ''}`}
							>
								<PixelElementIcon element={el} size={13} />
								<span>{ELEMENT_LABELS[locale][el]}</span>
							</button>
						);
					})}
				</div>

				<div className={styles.statusRight}>
					{hasActiveFilters ? (
						<button
							type="button"
							onClick={handleResetFilters}
							className={styles.resetFiltersBtn}
						>
							<PixelResetIcon size={12} />
							<span>{t('resetFiltersBtn')}</span>
						</button>
					) : null}
					<p className={`mono ${styles.countRow}`} aria-live="polite">
						{t('countLabel', {count: filtered.length})}
					</p>
				</div>
			</div>

			{filtered.length === 0 ? (
				<div className={`panel ${styles.emptyState}`}>
					<p>{t('noResults')}</p>
					<button
						type="button"
						onClick={handleResetFilters}
						className="btn btn-gold btn--sm"
					>
						<PixelResetIcon size={13} />
						<span>{t('resetFiltersBtn')}</span>
					</button>
				</div>
			) : (
				<div className={styles.grid}>
					{filtered.map((card) => (
						<CardPlate
							key={card.slug}
							href={`/deck/${card.slug}`}
							image={card.image}
							roman={card.roman}
							name={card.copy.name}
							suitLabel={SUIT_LABELS[locale][card.suit]}
							epithet={card.copy.epithet}
							variant="codex"
						/>
					))}
				</div>
			)}
		</div>
	);
}
