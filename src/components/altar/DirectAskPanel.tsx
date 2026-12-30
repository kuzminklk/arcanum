'use client';

import {useState, type FormEvent} from 'react';
import {useTranslations} from 'next-intl';
import {PixelArrowIcon, PixelCardsIcon} from '@/components/brand/PixelIcons';
import styles from './RitualAltar.module.css';

interface DirectAskPanelProps {
	askInput: string;
	askLoading: boolean;
	hasHistory: boolean;
	askError: boolean;
	askChips: string[];
	onChangeInput: (val: string) => void;
	onSubmit: (textOverride?: string, e?: FormEvent) => void;
	onRetry: () => void;
	onDrawForQuestion: () => void;
	onResetAsk: () => void;
}

export function DirectAskPanel({
	askInput,
	askLoading,
	hasHistory,
	askError,
	askChips,
	onChangeInput,
	onSubmit,
	onRetry,
	onDrawForQuestion,
	onResetAsk,
}: DirectAskPanelProps) {
	const t = useTranslations('altar');
	const [showChipsWhileChatting, setShowChipsWhileChatting] = useState(false);

	const visibleChips = !hasHistory || showChipsWhileChatting;

	return (
		<div className={styles.promptDeck}>
			{askError ? (
				<div className={styles.errorBanner} role="alert">
					<div>
						<strong className="mono">{t('oracleErrorTitle')}</strong>
						<p className={styles.errorBody}>{t('oracleErrorBody')}</p>
					</div>
					<button type="button" onClick={onRetry} className="btn btn-purple btn--sm">
						{t('retryBtn')}
					</button>
				</div>
			) : null}

			<form className={styles.followUpForm} onSubmit={(e) => onSubmit(undefined, e)}>
				<label htmlFor="direct-ask-input" className="sr-only">
					{t('directAskLabel')}
				</label>
				<input
					id="direct-ask-input"
					type="text"
					maxLength={360}
					value={askInput}
					onChange={(e) => onChangeInput(e.target.value)}
					placeholder={t('directAskPlaceholder')}
					className={`field ${styles.followUpInput}`}
				/>
				<button
					type="submit"
					disabled={askLoading || !askInput.trim()}
					className="btn btn-purple-solid"
				>
					<span>{t('directAskBtn')}</span>
					<PixelArrowIcon direction="right" size={13} />
				</button>
			</form>

			{visibleChips ? (
				<div className={styles.chipsRow}>
					{askChips.map((chip) => (
						<button
							key={chip}
							type="button"
							disabled={askLoading}
							className={`${styles.chipBtn} ${styles.chipBtnPurple}`}
							onClick={() => {
								setShowChipsWhileChatting(false);
								onSubmit(chip);
							}}
						>
							{chip}
						</button>
					))}
				</div>
			) : null}

			{hasHistory ? (
				<div className={styles.actionRow}>
					<button type="button" onClick={onDrawForQuestion} className="btn btn-gold">
						<PixelCardsIcon size={15} />
						<span>{t('drawForQuestionBtn')}</span>
					</button>
					<button
						type="button"
						onClick={() => setShowChipsWhileChatting((v) => !v)}
						className={styles.clearLink}
					>
						{showChipsWhileChatting ? t('hidePrompts') : t('showMorePrompts')}
					</button>
					<button type="button" onClick={onResetAsk} className={styles.clearLink}>
						{t('clearConversation')}
					</button>
				</div>
			) : null}
		</div>
	);
}
