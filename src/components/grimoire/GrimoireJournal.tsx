'use client';

import {useMemo, useRef, useState, useSyncExternalStore, type ChangeEvent} from 'react';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {getCardImageUrl, getSpreads, type SpreadId} from '@/content/tarot';
import {
	PixelCheckIcon,
	PixelCopyIcon,
	PixelDownloadIcon,
	PixelFlipIcon,
	PixelShareIcon,
	PixelSparkIcon,
	PixelTrashIcon,
	PixelUploadIcon,
} from '@/components/brand/PixelIcons';
import {
	clearGrimoireEntries,
	deleteGrimoireEntry,
	getGrimoireServerSnapshot,
	importGrimoireEntries,
	loadGrimoireEntries,
	subscribeGrimoire,
	type SavedGrimoireEntry,
} from '@/lib/grimoire-storage';
import {exportReadingCardPng} from '@/lib/reading-card-export';
import {SITE, getSiteUrl} from '@/lib/site';
import {openTelegramShare, triggerHaptic} from '@/lib/telegram';
import styles from './GrimoireJournal.module.css';

export function GrimoireJournal({locale}: {locale: Locale}) {
	const t = useTranslations('grimoirePage');
	const tAltar = useTranslations('altar');
	const spreads = useMemo(() => getSpreads(locale), [locale]);
	const fileInputRef = useRef<HTMLInputElement>(null);

	const entries = useSyncExternalStore<SavedGrimoireEntry[]>(
		subscribeGrimoire,
		loadGrimoireEntries,
		getGrimoireServerSnapshot,
	);

	const [spreadFilter, setSpreadFilter] = useState<'all' | SpreadId>('all');
	const [query, setQuery] = useState('');
	const [confirmingClear, setConfirmingClear] = useState(false);
	const [copiedId, setCopiedId] = useState<string | null>(null);
	const [exportingId, setExportingId] = useState<string | null>(null);
	const [importStatus, setImportStatus] = useState<{ok: boolean; message: string} | null>(null);

	const filtered = useMemo(() => {
		const q = query.trim().toLowerCase();
		return entries.filter((entry) => {
			if (spreadFilter !== 'all' && entry.spreadId !== spreadFilter) return false;
			if (!q) return true;
			return (
				entry.question.toLowerCase().includes(q) ||
				entry.spreadTitle.toLowerCase().includes(q) ||
				entry.cards.some((c) => c.name.toLowerCase().includes(q)) ||
				(entry.unifiedMessage ?? entry.synthesis).toLowerCase().includes(q)
			);
		});
	}, [entries, spreadFilter, query]);

	const handleDelete = (id: string) => {
		triggerHaptic({type: 'selection'});
		deleteGrimoireEntry(id);
	};

	const handleClearAll = () => {
		clearGrimoireEntries();
		setConfirmingClear(false);
		triggerHaptic({type: 'notification', status: 'warning'});
	};

	const handleExport = () => {
		const blob = new Blob([JSON.stringify(entries, null, 2)], {type: 'application/json'});
		const url = URL.createObjectURL(blob);
		const a = document.createElement('a');
		a.href = url;
		a.download = `arcanum-grimoire-${new Date().toISOString().slice(0, 10)}.json`;
		a.click();
		URL.revokeObjectURL(url);
		triggerHaptic({type: 'selection'});
	};

	const handleImportFile = async (e: ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;
		try {
			const text = await file.text();
			const res = importGrimoireEntries(text);
			if (res.ok) {
				setImportStatus({ok: true, message: t('importSuccess')});
				triggerHaptic({type: 'notification', status: 'success'});
			} else {
				setImportStatus({ok: false, message: t('importError')});
				triggerHaptic({type: 'notification', status: 'error'});
			}
		} catch {
			setImportStatus({ok: false, message: t('importError')});
		} finally {
			e.target.value = '';
		}
	};

	const formatEntryText = (entry: SavedGrimoireEntry): string => {
		const cardLines = entry.cards
			.map(
				(c) =>
					`• ${c.positionLabel}: ${c.roman} ${c.name} (${c.reversed ? tAltar('reversedTag') : tAltar('uprightTag')})`,
			)
			.join('\n');
		const body = entry.unifiedMessage || `${entry.counsel}\n\n${entry.synthesis}`;
		return `${tAltar('shareTextIntro')} — ${entry.spreadTitle}\n${cardLines}\n\n${body}`;
	};

	const handleCopyEntry = async (entry: SavedGrimoireEntry) => {
		try {
			await navigator.clipboard.writeText(formatEntryText(entry));
			setCopiedId(entry.id);
			triggerHaptic({type: 'notification', status: 'success'});
			window.setTimeout(() => setCopiedId((cur) => (cur === entry.id ? null : cur)), 2200);
		} catch {
			// Ignore clipboard failures
		}
	};

	const handleShareEntry = (entry: SavedGrimoireEntry) => {
		triggerHaptic({type: 'selection'});
		openTelegramShare(`${getSiteUrl()}/${locale}`, formatEntryText(entry));
	};

	const handleExportEntryPng = async (entry: SavedGrimoireEntry) => {
		if (exportingId) return;
		setExportingId(entry.id);
		triggerHaptic({type: 'selection'});
		try {
			const ok = await exportReadingCardPng({
				brandTitle: SITE.brand[locale],
				spreadTitle: entry.spreadTitle,
				lunarLabel: entry.lunarLabel,
				question: entry.question,
				excerpt: entry.unifiedMessage || entry.counsel || entry.synthesis,
				reversedTag: tAltar('reversedTag'),
				uprightTag: tAltar('uprightTag'),
				footerNote: `${SITE.coordinates} · RWS 1909`,
				cards: entry.cards.map((c) => ({
					imageUrl: getCardImageUrl(c.slug),
					roman: c.roman,
					name: c.name,
					positionLabel: c.positionLabel,
					reversed: c.reversed,
				})),
			});
			if (ok) {
				triggerHaptic({type: 'notification', status: 'success'});
			}
		} finally {
			setExportingId(null);
		}
	};

	const hiddenFileInput = (
		<input
			ref={fileInputRef}
			type="file"
			accept="application/json,.json"
			onChange={(e) => void handleImportFile(e)}
			className="sr-only"
			aria-label={t('importBtn')}
		/>
	);

	if (entries.length === 0) {
		return (
			<div className={`grimoire-frame ${styles.emptyBox}`}>
				{hiddenFileInput}
				<h2 style={{fontSize: '1.45rem'}}>{t('emptyTitle')}</h2>
				<p style={{color: 'var(--fg-dim)', maxWidth: '46ch'}}>{t('emptyBody')}</p>
				<div className={styles.actions}>
					<Link href="/" className="btn btn-gold">
						<PixelSparkIcon size={15} />
						<span>{t('emptyCta')}</span>
					</Link>
					<button
						type="button"
						onClick={() => fileInputRef.current?.click()}
						className="btn"
					>
						<PixelUploadIcon size={14} />
						<span>{t('importBtn')}</span>
					</button>
				</div>
				{importStatus ? (
					<p
						className="mono"
						style={{
							color: importStatus.ok ? 'var(--accent-text)' : 'var(--purple-text)',
						}}
					>
						{importStatus.message}
					</p>
				) : null}
			</div>
		);
	}

	const dateFmt = new Intl.DateTimeFormat(locale, {
		dateStyle: 'medium',
		timeStyle: 'short',
	});

	return (
		<div>
			{hiddenFileInput}
			<div className={styles.toolbar}>
				<div className={styles.toolbarTop}>
					<span className="mono">{t('countLabel', {count: filtered.length})}</span>
					<div className={styles.actions}>
						<button type="button" onClick={handleExport} className="btn btn--sm">
							<PixelDownloadIcon size={14} />
							<span>{t('exportBtn')}</span>
						</button>
						<button
							type="button"
							onClick={() => fileInputRef.current?.click()}
							className="btn btn--sm"
						>
							<PixelUploadIcon size={14} />
							<span>{t('importBtn')}</span>
						</button>
						{confirmingClear ? (
							<>
								<button
									type="button"
									onClick={handleClearAll}
									className="btn btn-gold btn--sm"
								>
									{t('clearConfirmBtn')}
								</button>
								<button
									type="button"
									onClick={() => setConfirmingClear(false)}
									className="btn btn--sm"
								>
									{t('cancelBtn')}
								</button>
							</>
						) : (
							<button
								type="button"
								onClick={() => setConfirmingClear(true)}
								className="btn btn--sm"
							>
								<PixelTrashIcon size={13} />
								<span>{t('clearAllBtn')}</span>
							</button>
						)}
					</div>
				</div>

				<div className={styles.filterBar}>
					<div className={styles.spreadPills}>
						<button
							type="button"
							onClick={() => setSpreadFilter('all')}
							className={`${styles.pillBtn} ${spreadFilter === 'all' ? styles.pillBtnActive : ''}`}
						>
							{t('filterAllSpreads')}
						</button>
						{spreads.map((sp) => (
							<button
								key={sp.id}
								type="button"
								onClick={() => setSpreadFilter(sp.id)}
								className={`${styles.pillBtn} ${spreadFilter === sp.id ? styles.pillBtnActive : ''}`}
							>
								{sp.title}
							</button>
						))}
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

				{importStatus ? (
					<p
						className="mono"
						style={{
							color: importStatus.ok ? 'var(--accent-text)' : 'var(--purple-text)',
						}}
					>
						{importStatus.message}
					</p>
				) : null}
			</div>

			<div className={styles.list}>
				{filtered.map((entry) => (
					<article key={entry.id} className={`grimoire-frame ${styles.entry}`}>
						<div className={styles.entryHeader}>
							<div>
								<span className="eyebrow">
									{entry.spreadTitle} · {entry.lunarLabel}
								</span>
								<h2 className={styles.entryTitle}>
									{entry.question || t('noQuestionLabel')}
								</h2>
							</div>
							<time
								className="mono"
								style={{color: 'var(--muted)'}}
								dateTime={entry.createdAt}
							>
								{dateFmt.format(new Date(entry.createdAt))}
							</time>
						</div>

						{/* Visual Pixel Card Thumbnails Strip */}
						<div className={styles.cardsStrip}>
							{entry.cards.map((c, idx) => (
								<Link
									key={`${c.slug}-${idx}`}
									href={`/deck/${c.slug}`}
									className={styles.miniPlateCard}
								>
									{/* eslint-disable-next-line @next/next/no-img-element */}
									<img
										src={getCardImageUrl(c.slug)}
										alt=""
										width={44}
										height={76}
										loading="lazy"
										className={`${styles.miniThumb} ${c.reversed ? styles.miniThumbReversed : ''}`}
									/>
									<span className={styles.miniMeta}>
										<span className={styles.miniPos}>{c.positionLabel}</span>
										<span className={styles.miniName}>
											{c.roman} · {c.name}
										</span>
										{c.reversed ? (
											<span className={styles.miniRev}>
												<PixelFlipIcon size={10} />
												<span>{tAltar('reversedTag')}</span>
											</span>
										) : null}
									</span>
								</Link>
							))}
						</div>

						<p className="oracle-voice" style={{whiteSpace: 'pre-line'}}>
							{entry.unifiedMessage || `${entry.counsel}\n\n${entry.synthesis}`}
						</p>

						{entry.followUps.length > 0 ? (
							<details className={styles.dialogueToggle}>
								<summary className={styles.dialogueSummary}>
									<span>{t('showFollowUps')}</span>
									<span className="tag tag-purple">
										{t('followUpsCount', {count: entry.followUps.length})}
									</span>
								</summary>
								<div className={styles.dialogueThread}>
									{entry.followUps.map((turn, idx) => (
										<div
											key={`${turn.createdAt}-${idx}`}
											className={
												turn.role === 'user'
													? styles.turnUser
													: styles.turnWizard
											}
										>
											{turn.text}
										</div>
									))}
								</div>
							</details>
						) : null}

						<div className={styles.entryFooter}>
							<button
								type="button"
								onClick={() => void handleCopyEntry(entry)}
								className="btn btn--sm"
							>
								{copiedId === entry.id ? (
									<PixelCheckIcon size={13} />
								) : (
									<PixelCopyIcon size={13} />
								)}
								<span>{copiedId === entry.id ? t('copiedTag') : t('copyBtn')}</span>
							</button>
							<button
								type="button"
								onClick={() => void handleExportEntryPng(entry)}
								disabled={exportingId === entry.id}
								className="btn btn--sm"
							>
								<PixelDownloadIcon size={13} />
								<span>
									{exportingId === entry.id
										? tAltar('downloadingImage')
										: tAltar('downloadImageBtn')}
								</span>
							</button>
							<button
								type="button"
								onClick={() => handleShareEntry(entry)}
								className="btn btn-purple btn--sm"
							>
								<PixelShareIcon size={13} />
								<span>{t('shareBtn')}</span>
							</button>
							<button
								type="button"
								onClick={() => handleDelete(entry.id)}
								className={`btn btn--sm ${styles.deleteBtn}`}
							>
								<PixelTrashIcon size={13} />
								<span>{t('deleteBtn')}</span>
							</button>
						</div>
					</article>
				))}
			</div>
		</div>
	);
}
