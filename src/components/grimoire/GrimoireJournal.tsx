'use client';

import {useState, useSyncExternalStore} from 'react';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {
	clearGrimoireEntries,
	deleteGrimoireEntry,
	getGrimoireServerSnapshot,
	loadGrimoireEntries,
	subscribeGrimoire,
	type SavedGrimoireEntry,
} from '@/lib/grimoire-storage';
import {triggerHaptic} from '@/lib/telegram';
import styles from './GrimoireJournal.module.css';

export function GrimoireJournal({locale}: {locale: Locale}) {
	const t = useTranslations('grimoirePage');
	const tAltar = useTranslations('altar');
	const entries = useSyncExternalStore<SavedGrimoireEntry[]>(
		subscribeGrimoire,
		loadGrimoireEntries,
		getGrimoireServerSnapshot,
	);
	const [confirmingClear, setConfirmingClear] = useState(false);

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

	if (entries.length === 0) {
		return (
			<div className={`grimoire-frame ${styles.emptyBox}`}>
				<h2 style={{fontSize: '1.45rem'}}>{t('emptyTitle')}</h2>
				<p style={{color: 'var(--fg-dim)', maxWidth: '46ch'}}>{t('emptyBody')}</p>
				<Link href="/" className="btn btn-gold">
					<span aria-hidden="true">✦</span>
					<span>{t('emptyCta')}</span>
				</Link>
			</div>
		);
	}

	const dateFmt = new Intl.DateTimeFormat(locale, {
		dateStyle: 'medium',
		timeStyle: 'short',
	});

	return (
		<div>
			<div className={styles.toolbar}>
				<span className="mono">{t('countLabel', {count: entries.length})}</span>
				<div className={styles.actions}>
					<button type="button" onClick={handleExport} className="btn">
						{t('exportBtn')}
					</button>
					{confirmingClear ? (
						<>
							<button type="button" onClick={handleClearAll} className="btn btn-gold">
								{t('clearConfirmBtn')}
							</button>
							<button
								type="button"
								onClick={() => setConfirmingClear(false)}
								className="btn"
							>
								{t('cancelBtn')}
							</button>
						</>
					) : (
						<button
							type="button"
							onClick={() => setConfirmingClear(true)}
							className="btn"
						>
							{t('clearAllBtn')}
						</button>
					)}
				</div>
			</div>

			<div className={styles.list}>
				{entries.map((entry) => (
					<article key={entry.id} className={`grimoire-frame ${styles.entry}`}>
						<div className={styles.entryHeader}>
							<div>
								<span className="eyebrow">
									{entry.spreadTitle} · {entry.lunarLabel}
								</span>
								<h2 style={{fontSize: '1.25rem', marginTop: '0.25rem'}}>
									{entry.question || t('noQuestionLabel')}
								</h2>
							</div>
							<div style={{display: 'flex', alignItems: 'center', gap: '0.75rem'}}>
								<time className="mono" dateTime={entry.createdAt}>
									{dateFmt.format(new Date(entry.createdAt))}
								</time>
								<button
									type="button"
									onClick={() => handleDelete(entry.id)}
									className="tag"
								>
									{t('deleteBtn')}
								</button>
							</div>
						</div>

						<div className={styles.cardsStrip}>
							{entry.cards.map((c, idx) => (
								<Link
									key={`${c.slug}-${idx}`}
									href={`/deck/${c.slug}`}
									className="tag tag-gold"
								>
									{c.positionLabel}: {c.roman} {c.name}{' '}
									{c.reversed ? `(${tAltar('reversedTag')})` : ''}
								</Link>
							))}
						</div>

						<p className="oracle-voice">{entry.counsel}</p>
						<p style={{color: 'var(--fg-dim)', fontSize: 'var(--text-sm)'}}>
							{entry.synthesis}
						</p>

						{entry.followUps.length > 0 ? (
							<span className="mono" style={{color: 'var(--muted)'}}>
								{t('followUpsCount', {count: entry.followUps.length})}
							</span>
						) : null}
					</article>
				))}
			</div>
		</div>
	);
}
