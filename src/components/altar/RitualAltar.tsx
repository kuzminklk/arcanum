'use client';

import {useMemo, useState, useSyncExternalStore, type FormEvent} from 'react';
import {useTranslations} from 'next-intl';
import {Link} from '@/i18n/navigation';
import type {Locale} from '@/i18n/routing';
import {
	ELEMENT_LABELS,
	SAMPLE_QUESTIONS,
	getDeck,
	getSpreads,
	type DrawnCardState,
	type SpreadId,
	type TarotCard,
	type TarotElement,
} from '@/content/tarot';
import {AstrolabeDivider} from '@/components/brand/Sigils';
import {useTelegram} from '@/components/telegram/TelegramProvider';
import {
	loadPersonalApiKey,
	saveGrimoireEntry,
	savePersonalApiKey,
	subscribePersonalApiKey,
	type OracleChatMessage,
} from '@/lib/grimoire-storage';
import type {
	OracleCardPayload,
	OracleFollowUpResponse,
	OracleReadingResponse,
} from '@/lib/oracle-engine';
import {getSiteUrl} from '@/lib/site';
import {openTelegramShare, triggerHaptic} from '@/lib/telegram';
import styles from './RitualAltar.module.css';

interface ShuffledDeckItem {
	slug: string;
	reversed: boolean;
}

function cryptoRandomInt(maxExclusive: number): number {
	const buf = new Uint32Array(1);
	crypto.getRandomValues(buf);
	return buf[0] % maxExclusive;
}

function createReadingId(): string {
	return `rd_${cryptoRandomInt(2_147_483_647).toString(36)}`;
}

function shuffleFullDeck(slugs: string[], pinnedFirstSlug?: string): ShuffledDeckItem[] {
	const pool = [...slugs];
	for (let i = pool.length - 1; i > 0; i -= 1) {
		const j = cryptoRandomInt(i + 1);
		const tmp = pool[i];
		pool[i] = pool[j];
		pool[j] = tmp;
	}
	if (pinnedFirstSlug) {
		const idx = pool.indexOf(pinnedFirstSlug);
		if (idx > 0) {
			pool.splice(idx, 1);
			pool.unshift(pinnedFirstSlug);
		}
	}
	return pool.map((slug) => ({
		slug,
		// Authentic riffle reversal frequency (~28%)
		reversed: cryptoRandomInt(100) < 28,
	}));
}

interface RitualAltarProps {
	locale: Locale;
	lunarSummary: string;
	initialSpread?: string;
	initialCardSlug?: string;
}

export function RitualAltar({
	locale,
	lunarSummary,
	initialSpread,
	initialCardSlug,
}: RitualAltarProps) {
	const t = useTranslations('altar');
	const {user, startParam} = useTelegram();

	const deck = useMemo(() => getDeck(locale), [locale]);
	const cardMap = useMemo(() => new Map<string, TarotCard>(deck.map((c) => [c.slug, c])), [deck]);
	const spreads = useMemo(() => getSpreads(locale), [locale]);

	const resolvedInitialSpread = useMemo<SpreadId>(() => {
		const candidate = initialSpread || startParam || '';
		if (
			candidate === 'daily' ||
			candidate === 'triad' ||
			candidate === 'crossroads' ||
			candidate === 'verdict'
		) {
			return candidate;
		}
		return 'triad';
	}, [initialSpread, startParam]);

	const [selectedSpreadId, setSelectedSpreadId] = useState<SpreadId | null>(null);
	const spreadId: SpreadId = selectedSpreadId ?? resolvedInitialSpread;

	const [question, setQuestion] = useState('');
	const [phase, setPhase] = useState<'setup' | 'shuffling' | 'picking' | 'reading'>('setup');
	const [shuffledDeck, setShuffledDeck] = useState<ShuffledDeckItem[]>([]);
	const [pickedIndices, setPickedIndices] = useState<number[]>([]);
	const [drawn, setDrawn] = useState<DrawnCardState[]>([]);

	const [consulting, setConsulting] = useState(false);
	const [reading, setReading] = useState<OracleReadingResponse | null>(null);
	const [readingId, setReadingId] = useState<string | null>(null);
	const [savedToGrimoire, setSavedToGrimoire] = useState(false);
	const [copied, setCopied] = useState(false);

	const [followUps, setFollowUps] = useState<OracleChatMessage[]>([]);
	const [followUpInput, setFollowUpInput] = useState('');
	const [followUpLoading, setFollowUpLoading] = useState(false);

	const storedApiKey = useSyncExternalStore(
		subscribePersonalApiKey,
		loadPersonalApiKey,
		() => '',
	);
	const hasStoredKey = Boolean(storedApiKey);
	const [settingsOpen, setSettingsOpen] = useState(false);
	const [apiKeyDraft, setApiKeyDraft] = useState('');

	const activeSpread = useMemo(
		() => spreads.find((s) => s.id === spreadId) ?? spreads[1],
		[spreads, spreadId],
	);

	const allPicked = drawn.length === activeSpread.cardCount;
	const allRevealed = allPicked && drawn.every((d) => d.revealed);

	function buildOracleCards(drawnCards: DrawnCardState[]): OracleCardPayload[] {
		return drawnCards.map((item) => {
			const card = cardMap.get(item.slug) ?? deck[0];
			const pos = activeSpread.positions[item.positionIndex] ?? activeSpread.positions[0];
			return {
				slug: card.slug,
				name: card.copy.name,
				epithet: card.copy.epithet,
				roman: card.roman,
				arcana: card.arcana,
				suit: card.suit,
				number: card.number,
				element: card.element,
				astrology: card.astrology,
				polarity: card.polarity,
				reversed: item.reversed,
				keywords: card.copy.keywords,
				upright: card.copy.upright,
				reversedMeaning: card.copy.reversed,
				counsel: card.copy.counsel,
				symbolism: card.copy.symbolism,
				positionLabel: pos.label,
				positionPrompt: pos.prompt,
			};
		});
	}

	async function requestOracleReading(cardsToRead: DrawnCardState[]) {
		if (cardsToRead.length !== activeSpread.cardCount || consulting) return;
		setConsulting(true);
		setPhase('reading');

		try {
			const personalApiKey = loadPersonalApiKey() || undefined;
			const res = await fetch('/api/oracle', {
				method: 'POST',
				headers: {'Content-Type': 'application/json'},
				body: JSON.stringify({
					kind: 'reading',
					locale,
					spreadId: activeSpread.id,
					spreadTitle: activeSpread.title,
					question,
					seekerName: user?.first_name,
					cards: buildOracleCards(cardsToRead),
					personalApiKey,
				}),
			});
			if (!res.ok) throw new Error('Oracle request failed');
			const data = (await res.json()) as OracleReadingResponse;
			setReading(data);
			setReadingId(createReadingId());
			triggerHaptic({type: 'notification', status: 'success'});
		} catch {
			triggerHaptic({type: 'notification', status: 'error'});
		} finally {
			setConsulting(false);
		}
	}

	const handleSelectSpread = (nextId: SpreadId) => {
		if (phase !== 'setup') {
			setPhase('setup');
			setDrawn([]);
			setPickedIndices([]);
			setReading(null);
			setFollowUps([]);
			setSavedToGrimoire(false);
		}
		setSelectedSpreadId(nextId);
		triggerHaptic({type: 'selection'});
	};

	const handleBeginShuffle = () => {
		triggerHaptic({type: 'impact', style: 'medium'});
		setPhase('shuffling');
		setReading(null);
		setReadingId(null);
		setFollowUps([]);
		setSavedToGrimoire(false);
		setDrawn([]);
		setPickedIndices([]);

		const slugs = deck.map((c) => c.slug);
		const pinned =
			initialCardSlug && cardMap.has(initialCardSlug) ? initialCardSlug : undefined;
		const nextDeck = shuffleFullDeck(slugs, pinned);
		setShuffledDeck(nextDeck);

		window.setTimeout(() => {
			triggerHaptic({type: 'selection'});
			setPhase('picking');
			if (pinned) {
				const initialDrawn: DrawnCardState[] = [
					{
						slug: nextDeck[0].slug,
						reversed: nextDeck[0].reversed,
						positionIndex: 0,
						revealed: true,
					},
				];
				setPickedIndices([0]);
				setDrawn(initialDrawn);
				if (activeSpread.cardCount === 1) {
					void requestOracleReading(initialDrawn);
				}
			}
		}, 560);
	};

	const handlePickFromFan = (fanIdx: number) => {
		if (drawn.length >= activeSpread.cardCount) return;
		if (pickedIndices.includes(fanIdx)) return;

		const item = shuffledDeck[fanIdx];
		if (!item) return;

		triggerHaptic({type: 'impact', style: 'medium'});
		const nextPosition = drawn.length;
		setPickedIndices((prev) => [...prev, fanIdx]);
		setDrawn((prev) => [
			...prev,
			{
				slug: item.slug,
				reversed: item.reversed,
				positionIndex: nextPosition,
				revealed: false,
			},
		]);
	};

	const handleAutoPickRemaining = () => {
		const needed = activeSpread.cardCount - drawn.length;
		if (needed <= 0) return;

		const nextPicked = [...pickedIndices];
		const additions: DrawnCardState[] = [];
		let cursor = 0;

		while (additions.length < needed && cursor < shuffledDeck.length) {
			if (!nextPicked.includes(cursor)) {
				nextPicked.push(cursor);
				additions.push({
					slug: shuffledDeck[cursor].slug,
					reversed: shuffledDeck[cursor].reversed,
					positionIndex: drawn.length + additions.length,
					revealed: true,
				});
			}
			cursor += 1;
		}

		triggerHaptic({type: 'impact', style: 'heavy'});
		const completed = drawn.map((c) => ({...c, revealed: true})).concat(additions);
		setPickedIndices(nextPicked);
		setDrawn(completed);
		void requestOracleReading(completed);
	};

	const handleRevealCard = (posIdx: number) => {
		const target = drawn.find((d) => d.positionIndex === posIdx);
		if (!target || target.revealed) return;

		const card = cardMap.get(target.slug);
		triggerHaptic({
			type: 'impact',
			style: card?.arcana === 'major' ? 'heavy' : 'light',
		});

		const nextDrawn = drawn.map((item) =>
			item.positionIndex === posIdx ? {...item, revealed: true} : item,
		);
		setDrawn(nextDrawn);

		if (
			nextDrawn.length === activeSpread.cardCount &&
			nextDrawn.every((d) => d.revealed) &&
			!reading
		) {
			void requestOracleReading(nextDrawn);
		}
	};

	const handleRevealAll = () => {
		triggerHaptic({type: 'impact', style: 'heavy'});
		const nextDrawn = drawn.map((item) => ({...item, revealed: true}));
		setDrawn(nextDrawn);
		if (nextDrawn.length === activeSpread.cardCount && !reading) {
			void requestOracleReading(nextDrawn);
		}
	};

	function persistEntry(
		currentReading: OracleReadingResponse,
		currentFollowUps: OracleChatMessage[],
		id: string,
	) {
		saveGrimoireEntry({
			id,
			createdAt: new Date().toISOString(),
			locale,
			spreadId: activeSpread.id,
			spreadTitle: activeSpread.title,
			question,
			lunarLabel: currentReading.lunarLabel,
			engineMode: currentReading.engineMode,
			verdict: currentReading.verdict,
			cards: drawn.map((item) => {
				const card = cardMap.get(item.slug) ?? deck[0];
				const pos = activeSpread.positions[item.positionIndex] ?? activeSpread.positions[0];
				return {
					slug: card.slug,
					name: card.copy.name,
					roman: card.roman,
					reversed: item.reversed,
					positionLabel: pos.label,
				};
			}),
			invocation: currentReading.invocation,
			positions: currentReading.positions,
			synthesis: currentReading.synthesis,
			counsel: currentReading.counsel,
			followUps: currentFollowUps,
		});
	}

	const handleSaveGrimoire = () => {
		if (!reading || !readingId) return;
		persistEntry(reading, followUps, readingId);
		setSavedToGrimoire(true);
		triggerHaptic({type: 'notification', status: 'success'});
	};

	const buildPlainTextSummary = (): string => {
		if (!reading) return '';
		const cardLines = drawn
			.map((item) => {
				const card = cardMap.get(item.slug) ?? deck[0];
				const pos = activeSpread.positions[item.positionIndex] ?? activeSpread.positions[0];
				const orient = item.reversed ? t('reversedTag') : t('uprightTag');
				return `• ${pos.label}: ${card.roman} ${card.copy.name} (${orient})`;
			})
			.join('\n');

		return `${t('shareTextIntro')} — ${activeSpread.title}\n${cardLines}\n\n${reading.counsel}`;
	};

	const handleShareTelegram = () => {
		if (!reading) return;
		triggerHaptic({type: 'selection'});
		const url = `${getSiteUrl()}/${locale}`;
		openTelegramShare(url, buildPlainTextSummary());
	};

	const handleCopyReading = async () => {
		if (!reading) return;
		try {
			await navigator.clipboard.writeText(
				`${buildPlainTextSummary()}\n\n${reading.synthesis}`,
			);
			setCopied(true);
			triggerHaptic({type: 'notification', status: 'success'});
			window.setTimeout(() => setCopied(false), 2400);
		} catch {
			// Ignore clipboard failures
		}
	};

	const handleSendFollowUp = async (textOverride?: string, e?: FormEvent) => {
		e?.preventDefault();
		const askText = (textOverride ?? followUpInput).trim();
		if (!askText || !reading || followUpLoading) return;

		const userTurn: OracleChatMessage = {
			role: 'user',
			text: askText,
			createdAt: new Date().toISOString(),
		};
		const updatedBefore = [...followUps, userTurn];
		setFollowUps(updatedBefore);
		if (!textOverride) setFollowUpInput('');
		setFollowUpLoading(true);
		triggerHaptic({type: 'selection'});

		try {
			const personalApiKey = loadPersonalApiKey() || undefined;
			const res = await fetch('/api/oracle', {
				method: 'POST',
				headers: {'Content-Type': 'application/json'},
				body: JSON.stringify({
					kind: 'followup',
					locale,
					spreadId: activeSpread.id,
					spreadTitle: activeSpread.title,
					question,
					seekerName: user?.first_name,
					cards: buildOracleCards(drawn),
					priorSynthesis: reading.synthesis,
					history: updatedBefore.map((m) => ({role: m.role, text: m.text})),
					followUpQuestion: askText,
					personalApiKey,
				}),
			});
			if (!res.ok) throw new Error('Follow-up failed');
			const data = (await res.json()) as OracleFollowUpResponse;
			const wizardTurn: OracleChatMessage = {
				role: 'wizard',
				text: data.answer,
				createdAt: new Date().toISOString(),
			};
			const finalThread = [...updatedBefore, wizardTurn];
			setFollowUps(finalThread);
			if (savedToGrimoire && readingId) {
				persistEntry(reading, finalThread, readingId);
			}
			triggerHaptic({type: 'notification', status: 'success'});
		} catch {
			triggerHaptic({type: 'notification', status: 'error'});
		} finally {
			setFollowUpLoading(false);
		}
	};

	const handleReset = () => {
		triggerHaptic({type: 'selection'});
		setPhase('setup');
		setDrawn([]);
		setPickedIndices([]);
		setReading(null);
		setReadingId(null);
		setFollowUps([]);
		setSavedToGrimoire(false);
	};

	const handleToggleSettings = () => {
		if (!settingsOpen) {
			setApiKeyDraft(storedApiKey);
		}
		setSettingsOpen((prev) => !prev);
	};

	const handleSaveApiKey = () => {
		savePersonalApiKey(apiKeyDraft);
		triggerHaptic({type: 'notification', status: 'success'});
	};

	const handleClearApiKey = () => {
		setApiKeyDraft('');
		savePersonalApiKey('');
		triggerHaptic({type: 'selection'});
	};

	const suggestions = t.raw('followUpSuggestions') as string[];

	return (
		<section className={styles.altarSection} aria-labelledby="altar-heading">
			<div className="container">
				<div className={styles.heroHeader}>
					<div className={styles.topBar}>
						<span className="eyebrow">
							<span aria-hidden="true">✦</span>
							<span>{t('eyebrow')}</span>
							<span>·</span>
							<span>
								{t('lunarPrefix')}: {lunarSummary}
							</span>
						</span>

						<button
							type="button"
							className="tag"
							onClick={handleToggleSettings}
							aria-expanded={settingsOpen}
						>
							<span aria-hidden="true">⚙</span>
							<span>{t('settingsBtn')}</span>
							{hasStoredKey ? <span>· ★</span> : null}
						</button>
					</div>

					{user?.first_name ? (
						<p className={styles.greetingBanner}>
							<span aria-hidden="true">☽</span>
							<span>{t('telegramGreeting', {name: user.first_name})}</span>
						</p>
					) : null}

					<h1 id="altar-heading" className={styles.title}>
						{t('title')}
					</h1>
					<p className={styles.subtitle}>{t('subtitle')}</p>
				</div>

				{settingsOpen ? (
					<div className={`panel ${styles.settingsPanel}`}>
						<div className={styles.labelRow}>
							<strong className="mono">{t('settingsTitle')}</strong>
							{hasStoredKey ? (
								<span className="tag tag-gold">{t('apiKeySavedTag')}</span>
							) : null}
						</div>
						<p
							className="mono"
							style={{textTransform: 'none', letterSpacing: '0.02em'}}
						>
							{t('settingsHint')}
						</p>
						<div className={styles.settingsRow}>
							<input
								type="password"
								value={apiKeyDraft}
								onChange={(e) => setApiKeyDraft(e.target.value)}
								placeholder={t('apiKeyPlaceholder')}
								className={`field ${styles.settingsInput}`}
								autoComplete="off"
							/>
							<button
								type="button"
								onClick={handleSaveApiKey}
								className="btn btn-gold"
							>
								{t('apiKeySaveBtn')}
							</button>
							{hasStoredKey ? (
								<button type="button" onClick={handleClearApiKey} className="btn">
									{t('apiKeyClearBtn')}
								</button>
							) : null}
						</div>
					</div>
				) : null}

				<div className={styles.labelRow} style={{marginBottom: '0.65rem'}}>
					<span className="mono">{t('spreadLabel')}</span>
				</div>
				<div className={styles.spreadGrid} role="radiogroup" aria-label={t('spreadLabel')}>
					{spreads.map((sp) => {
						const active = sp.id === spreadId;
						return (
							<button
								key={sp.id}
								type="button"
								role="radio"
								aria-checked={active}
								onClick={() => handleSelectSpread(sp.id)}
								className={`${styles.spreadCard} plate-ticks ${active ? styles.spreadCardActive : ''}`}
							>
								<span className={styles.spreadMeta}>
									<span>{sp.numeral}</span>
									<span>{sp.cardCount} ◈</span>
								</span>
								<span className={styles.spreadTitle}>{sp.title}</span>
								<span className={styles.spreadDesc}>{sp.description}</span>
							</button>
						);
					})}
				</div>

				<div className={styles.questionBox}>
					<div className={styles.labelRow}>
						<label htmlFor="seeker-question" className="mono">
							{t('questionLabel')}
						</label>
						{question ? (
							<button
								type="button"
								onClick={() => setQuestion('')}
								className="mono"
								style={{color: 'var(--muted)'}}
							>
								{t('clearQuestion')}
							</button>
						) : null}
					</div>
					<input
						id="seeker-question"
						type="text"
						maxLength={360}
						value={question}
						onChange={(e) => setQuestion(e.target.value)}
						placeholder={t('questionPlaceholder')}
						className="field"
						disabled={phase !== 'setup'}
					/>
					{phase === 'setup' ? (
						<div className={styles.chipsRow} aria-label={t('sampleQuestionsLabel')}>
							{SAMPLE_QUESTIONS[locale].map((sample) => (
								<button
									key={sample}
									type="button"
									className={styles.chipBtn}
									onClick={() => {
										setQuestion(sample);
										triggerHaptic({type: 'selection'});
									}}
								>
									{sample}
								</button>
							))}
						</div>
					) : null}
				</div>

				<div className={styles.actionRow}>
					{phase === 'setup' ? (
						<button type="button" onClick={handleBeginShuffle} className="btn btn-gold">
							<span aria-hidden="true">✦</span>
							<span>{t('beginShuffleBtn')}</span>
						</button>
					) : (
						<>
							{!allPicked && phase === 'picking' ? (
								<button
									type="button"
									onClick={handleAutoPickRemaining}
									className="btn btn-gold"
								>
									<span aria-hidden="true">✦</span>
									<span>{t('autoPickBtn')}</span>
								</button>
							) : null}
							{allPicked && !allRevealed ? (
								<button
									type="button"
									onClick={handleRevealAll}
									className="btn btn-gold"
								>
									<span aria-hidden="true">◈</span>
									<span>{t('revealAllBtn')}</span>
								</button>
							) : null}
							{allRevealed && !reading && !consulting ? (
								<button
									type="button"
									onClick={() => void requestOracleReading(drawn)}
									className="btn btn-gold"
								>
									<span aria-hidden="true">✦</span>
									<span>{t('consultWizardBtn')}</span>
								</button>
							) : null}
							<button type="button" onClick={handleReset} className="btn">
								<span aria-hidden="true">↺</span>
								<span>{t('resetBtn')}</span>
							</button>
						</>
					)}
				</div>

				{phase === 'shuffling' ? (
					<div className={styles.shufflingDeck} role="status" aria-live="polite">
						<div className={styles.shuffleCardAnim} />
						<div className={styles.shuffleCardAnim} />
						<div className={styles.shuffleCardAnim} />
						<span className="mono">{t('shufflingStatus')}</span>
					</div>
				) : null}

				{phase === 'picking' && !allPicked ? (
					<div className={styles.fanChamber}>
						<div className={styles.fanHeader}>
							<span className="mono" aria-live="polite">
								{t('deckReadyPrompt', {
									picked: drawn.length,
									total: activeSpread.cardCount,
								})}
							</span>
						</div>
						<div className={styles.fanRibbon}>
							{shuffledDeck.map((item, idx) => {
								const picked = pickedIndices.includes(idx);
								return (
									<button
										key={item.slug}
										type="button"
										disabled={picked}
										onClick={() => handlePickFromFan(idx)}
										className={`${styles.fanBackBtn} ${picked ? styles.fanBackBtnPicked : ''}`}
										aria-label={`Plate ${idx + 1}`}
									>
										<span className={styles.fanIndex}>
											{String(idx + 1).padStart(2, '0')}
										</span>
									</button>
								);
							})}
						</div>
					</div>
				) : null}

				{phase === 'picking' || phase === 'reading' ? (
					<div className={styles.slotsGrid}>
						{activeSpread.positions.map((pos, posIdx) => {
							const item = drawn.find((d) => d.positionIndex === posIdx);
							const card = item ? cardMap.get(item.slug) : undefined;

							return (
								<div key={pos.id} className={styles.slotColumn}>
									<div className={styles.slotPositionHeader}>
										<span className={styles.slotNumber}>
											{String(posIdx + 1).padStart(2, '0')}
										</span>
										<span className={styles.slotTitle}>{pos.label}</span>
									</div>

									<div className={`${styles.cardStage} plate-ticks`}>
										{!item || !card ? (
											<div className={styles.emptySlot}>
												<span aria-hidden="true">◈</span>
												<span>{pos.prompt}</span>
											</div>
										) : (
											<button
												type="button"
												onClick={() => handleRevealCard(posIdx)}
												className={`${styles.flipButton} ${item.revealed ? styles.flipButtonRevealed : ''}`}
												aria-label={
													item.revealed
														? `${card.roman} ${card.copy.name}`
														: `${pos.label} — ${t('tapCardToReveal')}`
												}
											>
												<span
													className={`${styles.cardFace} ${styles.cardFaceBack}`}
												>
													<span className={styles.tapHint}>
														{t('tapCardToReveal')}
													</span>
												</span>
												<span
													className={`${styles.cardFace} ${styles.cardFaceFront}`}
												>
													{/* eslint-disable-next-line @next/next/no-img-element */}
													<img
														src={card.image}
														alt={`${card.copy.name} — ${item.reversed ? t('reversedTag') : t('uprightTag')}`}
														width={360}
														height={620}
														className={`${styles.cardArt} ${item.reversed ? styles.cardArtReversed : ''}`}
													/>
												</span>
											</button>
										)}
									</div>

									{item?.revealed && card ? (
										<div className={styles.cardCaption}>
											<span className="tag tag-gold">
												{card.roman} ·{' '}
												{item.reversed ? t('reversedTag') : t('uprightTag')}
											</span>
											<Link
												href={`/deck/${card.slug}`}
												className={styles.cardNameLink}
											>
												{card.copy.name}
											</Link>
											<span className={styles.cardEpithet}>
												{card.copy.epithet}
											</span>
											<div className={styles.keywordsRow}>
												{card.copy.keywords.map((kw) => (
													<span key={kw} className="tag">
														{kw}
													</span>
												))}
											</div>
										</div>
									) : null}
								</div>
							);
						})}
					</div>
				) : null}

				{consulting ? (
					<div
						className="grimoire-frame"
						style={{marginTop: '2rem', textAlign: 'center'}}
						role="status"
						aria-live="polite"
					>
						<p className="oracle-voice">{t('consultingStatus')}</p>
					</div>
				) : null}

				{reading ? (
					<article
						className={`grimoire-frame ${styles.prophecyChamber}`}
						aria-live="polite"
						aria-labelledby="prophecy-heading"
					>
						<header className={styles.wizardMasthead}>
							<div className={styles.wizardIdentity}>
								{/* eslint-disable-next-line @next/next/no-img-element */}
								<img
									src="/brand/wizard-aurelius.webp"
									alt=""
									width={68}
									height={68}
									className={styles.wizardAvatar}
								/>
								<div>
									<span className="eyebrow">{t('wizardTitle')}</span>
									<h2 id="prophecy-heading" style={{fontSize: '1.5rem'}}>
										{t('wizardName')} · {t('readingHeading')}
									</h2>
								</div>
							</div>

							<div className={styles.wizardBadges}>
								<span className="tag tag-gold">
									{reading.lunarGlyph} {reading.lunarLabel}
								</span>
								<span className="tag">
									{reading.engineMode === 'llm'
										? t('engineLiveTag')
										: t('engineSymbolicTag')}
								</span>
							</div>
						</header>

						{reading.verdict ? (
							<div className={styles.verdictPlate}>
								<span className="mono">{t('verdictHeading')}</span>
								<strong className={styles.verdictValue}>
									{reading.verdict === 'yes'
										? t('verdictYes')
										: reading.verdict === 'no'
											? t('verdictNo')
											: t('verdictConditional')}
								</strong>
								{reading.verdictExplanation ? (
									<p>{reading.verdictExplanation}</p>
								) : null}
							</div>
						) : null}

						<p className="oracle-voice">{reading.invocation}</p>

						<AstrolabeDivider />

						<div>
							<h3
								className="mono"
								style={{marginBottom: '0.85rem', color: 'var(--accent-text)'}}
							>
								{t('positionsHeading')}
							</h3>
							<div className={styles.positionsList}>
								{reading.positions.map((pos, idx) => (
									<div
										key={`${pos.positionLabel}-${idx}`}
										className={styles.positionItem}
									>
										<div className={styles.positionTop}>
											<span
												className="mono"
												style={{color: 'var(--accent-text)'}}
											>
												{String(idx + 1).padStart(2, '0')} ·{' '}
												{pos.positionLabel}
											</span>
											<strong>{pos.cardTitle}</strong>
										</div>
										<p>{pos.reading}</p>
									</div>
								))}
							</div>
						</div>

						<div>
							<h3
								className="mono"
								style={{marginBottom: '0.6rem', color: 'var(--accent-text)'}}
							>
								{t('synthesisHeading')} · {t('elementalHeading')}
							</h3>
							<p>{reading.synthesis}</p>
							<div className={styles.elementalMeter}>
								{(
									['spirit', 'fire', 'water', 'air', 'earth'] as TarotElement[]
								).map((el) => {
									const count = reading.elemental.counts[el];
									if (!count) return null;
									return (
										<span
											key={el}
											className={`tag ${reading.elemental.dominant === el ? 'tag-gold' : ''}`}
										>
											{ELEMENT_LABELS[locale][el]}: {count}
										</span>
									);
								})}
							</div>
						</div>

						<div className={`on-paper ${styles.counselSeal}`}>
							<span className="eyebrow" style={{marginBottom: '0.4rem'}}>
								✦ {t('counselHeading')}
							</span>
							<p className="oracle-voice">{reading.counsel}</p>
						</div>

						<div className={styles.actionRow}>
							<button
								type="button"
								onClick={handleSaveGrimoire}
								disabled={savedToGrimoire}
								className="btn btn-gold"
							>
								<span aria-hidden="true">☽</span>
								<span>
									{savedToGrimoire ? t('savedGrimoireTag') : t('saveGrimoireBtn')}
								</span>
							</button>
							<button type="button" onClick={handleShareTelegram} className="btn">
								<span aria-hidden="true">↗</span>
								<span>{t('shareTelegramBtn')}</span>
							</button>
							<button type="button" onClick={handleCopyReading} className="btn">
								<span aria-hidden="true">⎘</span>
								<span>{copied ? t('copiedTag') : t('copyReadingBtn')}</span>
							</button>
							<button type="button" onClick={handleReset} className="btn">
								<span aria-hidden="true">↺</span>
								<span>{t('resetBtn')}</span>
							</button>
						</div>

						<div className={styles.followUpBox}>
							<h3 className="mono" style={{color: 'var(--accent-text)'}}>
								{t('followUpHeading')}
							</h3>

							<div className={styles.chipsRow}>
								{suggestions.map((sug) => (
									<button
										key={sug}
										type="button"
										disabled={followUpLoading}
										className={styles.chipBtn}
										onClick={() => void handleSendFollowUp(sug)}
									>
										{sug}
									</button>
								))}
							</div>

							{followUps.length > 0 ? (
								<div className={styles.chatThread} aria-live="polite">
									{followUps.map((msg, idx) => (
										<div
											key={`${msg.createdAt}-${idx}`}
											className={
												msg.role === 'user'
													? styles.chatBubbleUser
													: styles.chatBubbleWizard
											}
										>
											{msg.text}
										</div>
									))}
								</div>
							) : null}

							{followUpLoading ? (
								<p className="mono">{t('followUpThinking')}</p>
							) : null}

							<form
								className={styles.followUpForm}
								onSubmit={(e) => void handleSendFollowUp(undefined, e)}
							>
								<input
									type="text"
									maxLength={320}
									value={followUpInput}
									onChange={(e) => setFollowUpInput(e.target.value)}
									placeholder={t('followUpPlaceholder')}
									className={`field ${styles.followUpInput}`}
									aria-label={t('followUpHeading')}
								/>
								<button
									type="submit"
									disabled={followUpLoading || !followUpInput.trim()}
									className="btn btn-gold"
								>
									{t('followUpSendBtn')}
								</button>
							</form>
						</div>
					</article>
				) : null}
			</div>
		</section>
	);
}
