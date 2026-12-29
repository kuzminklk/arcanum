'use client';

import {useEffect, useMemo, useState, type FormEvent} from 'react';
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
} from '@/content/tarot';
import {PixelType} from '@/components/brand/PixelType';
import {SpreadPixelIcon} from '@/components/brand/Sigils';
import {WizardStage, type WizardState} from '@/components/altar/WizardStage';
import {useTelegram} from '@/components/telegram/TelegramProvider';
import {saveGrimoireEntry, type OracleChatMessage} from '@/lib/grimoire-storage';
import type {
	OracleCardPayload,
	OracleFollowUpResponse,
	OracleReadingResponse,
} from '@/lib/oracle-engine';
import {getSiteUrl} from '@/lib/site';
import {openTelegramShare, triggerHaptic} from '@/lib/telegram';
import styles from './RitualAltar.module.css';

type RitualMode = 'spread' | 'ask';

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
		reversed: cryptoRandomInt(100) < 28,
	}));
}

function useTypewriter(fullText: string, speedMs = 14) {
	const [progress, setProgress] = useState<{text: string; count: number}>({text: '', count: 0});
	const done = !fullText || (progress.text === fullText && progress.count >= fullText.length);

	useEffect(() => {
		if (!fullText) return;
		const prefersReduced =
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches;
		if (prefersReduced) {
			const id = window.setTimeout(() => {
				setProgress({text: fullText, count: fullText.length});
			}, 0);
			return () => window.clearTimeout(id);
		}

		const stepSize = Math.max(2, Math.ceil(fullText.length / 130));
		const timer = window.setInterval(() => {
			setProgress((cur) => {
				const base = cur.text === fullText ? cur.count : 0;
				const next = Math.min(fullText.length, base + stepSize);
				if (next >= fullText.length) {
					window.clearInterval(timer);
				}
				return {text: fullText, count: next};
			});
		}, speedMs);

		return () => window.clearInterval(timer);
	}, [fullText, speedMs]);

	const visibleCount = progress.text === fullText ? progress.count : 0;
	return {
		visibleText: done ? fullText : fullText.slice(0, visibleCount),
		done,
		skip: () => setProgress({text: fullText, count: fullText.length}),
	};
}

interface RitualAltarProps {
	locale: Locale;
	initialSpread?: string;
	initialCardSlug?: string;
}

export function RitualAltar({locale, initialSpread, initialCardSlug}: RitualAltarProps) {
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

	// Solid two-ritual model: (1) Card Spread draw, (2) Direct dialogue with Aurelius
	const [ritualMode, setRitualMode] = useState<RitualMode>('spread');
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

	// Direct dialogue ritual state (multi-turn conversation directly with Aurelius)
	const [askInput, setAskInput] = useState('');
	const [askHistory, setAskHistory] = useState<OracleChatMessage[]>([]);
	const [askLoading, setAskLoading] = useState(false);
	const [askMood, setAskMood] = useState<string | null>(null);
	const [lastAskedText, setLastAskedText] = useState('');

	// Tap whisper override
	const [wizardWhisper, setWizardWhisper] = useState<{text: string; emoji: string} | null>(null);

	// Post-spread follow-up dialogue
	const [followUps, setFollowUps] = useState<OracleChatMessage[]>([]);
	const [followUpInput, setFollowUpInput] = useState('');
	const [followUpLoading, setFollowUpLoading] = useState(false);
	const [followUpMood, setFollowUpMood] = useState<string | null>(null);

	const activeSpread = useMemo(
		() => spreads.find((s) => s.id === spreadId) ?? spreads[1],
		[spreads, spreadId],
	);

	const allPicked = drawn.length === activeSpread.cardCount;
	const allRevealed = allPicked && drawn.every((d) => d.revealed);

	const unifiedText = reading ? reading.unifiedMessage || reading.synthesis : '';
	const readingTyped = useTypewriter(unifiedText, 16);

	const lastWizardFollowUp = useMemo(
		() => [...followUps].reverse().find((m) => m.role === 'wizard')?.text ?? '',
		[followUps],
	);
	const followUpTyped = useTypewriter(lastWizardFollowUp, 14);

	const lastWizardAsk = useMemo(
		() => [...askHistory].reverse().find((m) => m.role === 'wizard')?.text ?? '',
		[askHistory],
	);
	const askTyped = useTypewriter(lastWizardAsk, 14);

	const whisperTyped = useTypewriter(wizardWhisper?.text ?? '', 14);

	const wizardState: WizardState = useMemo(() => {
		if (ritualMode === 'spread' && phase === 'shuffling') return 'shuffling';
		if (consulting || askLoading || followUpLoading) return 'casting';
		if (ritualMode === 'spread' && reading && !readingTyped.done) return 'speaking';
		if (ritualMode === 'spread' && lastWizardFollowUp && !followUpTyped.done) return 'speaking';
		if (ritualMode === 'ask' && lastWizardAsk && !askTyped.done) return 'speaking';
		if (wizardWhisper && !whisperTyped.done) return 'speaking';
		if (ritualMode === 'spread' && phase === 'picking') return 'picking';
		return 'idle';
	}, [
		ritualMode,
		phase,
		consulting,
		askLoading,
		followUpLoading,
		reading,
		readingTyped.done,
		lastWizardFollowUp,
		followUpTyped.done,
		lastWizardAsk,
		askTyped.done,
		wizardWhisper,
		whisperTyped.done,
	]);

	const statusLabel = useMemo(() => {
		switch (wizardState) {
			case 'shuffling':
				return t('wizardStatusShuffling');
			case 'picking':
				return t('wizardStatusPicking');
			case 'casting':
				return t('wizardStatusCasting');
			case 'speaking':
				return t('wizardStatusSpeaking');
			default:
				return t('wizardStatusIdle');
		}
	}, [wizardState, t]);

	const moodEmoji = useMemo(() => {
		if (ritualMode === 'spread' && phase === 'shuffling') return '🃏';
		if (consulting || askLoading || followUpLoading) return '🔮';
		if (ritualMode === 'ask' && askMood) return askMood;
		if (ritualMode === 'spread' && followUpMood) return followUpMood;
		if (ritualMode === 'spread' && reading) return reading.moodEmoji || '✨';
		if (wizardWhisper) return wizardWhisper.emoji;
		if (ritualMode === 'spread' && phase === 'picking') return '✨';
		return '🌙';
	}, [
		ritualMode,
		phase,
		consulting,
		askLoading,
		followUpLoading,
		askMood,
		followUpMood,
		reading,
		wizardWhisper,
	]);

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
		setWizardWhisper(null);
		setFollowUpMood(null);

		try {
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

	const handleSwitchMode = (mode: RitualMode) => {
		setRitualMode(mode);
		setWizardWhisper(null);
		triggerHaptic({type: 'selection'});
	};

	const handleSendDirectAsk = async (textOverride?: string, e?: FormEvent) => {
		e?.preventDefault();
		const trimmed = (textOverride ?? askInput).trim();
		if (!trimmed || askLoading) return;

		const userTurn: OracleChatMessage = {
			role: 'user',
			text: trimmed,
			createdAt: new Date().toISOString(),
		};
		const nextHistory = [...askHistory, userTurn];
		setAskHistory(nextHistory);
		setLastAskedText(trimmed);
		setWizardWhisper(null);
		if (!textOverride) setAskInput('');
		setAskLoading(true);
		triggerHaptic({type: 'selection'});

		try {
			const res = await fetch('/api/oracle', {
				method: 'POST',
				headers: {'Content-Type': 'application/json'},
				body: JSON.stringify({
					kind: 'ask',
					locale,
					question: trimmed,
					seekerName: user?.first_name,
					history: nextHistory.map((m) => ({role: m.role, text: m.text})),
				}),
			});
			if (!res.ok) throw new Error('Ask failed');
			const data = (await res.json()) as OracleFollowUpResponse;
			const wizardTurn: OracleChatMessage = {
				role: 'wizard',
				text: data.answer,
				createdAt: new Date().toISOString(),
			};
			setAskHistory([...nextHistory, wizardTurn]);
			setAskMood(data.moodEmoji || '✨');
			triggerHaptic({type: 'notification', status: 'success'});
		} catch {
			triggerHaptic({type: 'notification', status: 'error'});
		} finally {
			setAskLoading(false);
		}
	};

	const handleDrawCardsForQuestion = () => {
		if (lastAskedText) {
			setQuestion(lastAskedText);
		}
		setRitualMode('spread');
		triggerHaptic({type: 'selection'});
	};

	const handleSelectSpread = (nextId: SpreadId) => {
		if (phase !== 'setup') {
			setPhase('setup');
			setDrawn([]);
			setPickedIndices([]);
			setReading(null);
			setFollowUps([]);
			setFollowUpMood(null);
			setSavedToGrimoire(false);
			setWizardWhisper(null);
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
		setFollowUpMood(null);
		setSavedToGrimoire(false);
		setWizardWhisper(null);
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
		}, 620);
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
			unifiedMessage: currentReading.unifiedMessage,
			moodEmoji: currentReading.moodEmoji,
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
				const orient = item.reversed ? t('reversedTag') : t('uprightTag');
				return `• ${card.roman} ${card.copy.name} (${orient})`;
			})
			.join('\n');
		return `${t('shareTextIntro')} — ${activeSpread.title}\n${cardLines}\n\n${reading.unifiedMessage || reading.counsel}`;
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
			await navigator.clipboard.writeText(buildPlainTextSummary());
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
					priorSynthesis: reading.unifiedMessage || reading.synthesis,
					history: updatedBefore.map((m) => ({role: m.role, text: m.text})),
					followUpQuestion: askText,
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
			setFollowUpMood(data.moodEmoji || '✨');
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
		setFollowUpMood(null);
		setWizardWhisper(null);
		setSavedToGrimoire(false);
	};

	const handleResetAsk = () => {
		triggerHaptic({type: 'selection'});
		setAskHistory([]);
		setAskMood(null);
		setLastAskedText('');
		setWizardWhisper(null);
	};

	const spreadChips = SAMPLE_QUESTIONS[locale].slice(0, 3);
	const askChips = t.raw('directAskSuggestions') as string[];
	const followUpChips = (t.raw('followUpSuggestions') as string[]).slice(0, 3);
	const whispers = t.raw('wizardTapWhispers') as string[];

	const greetingText = user?.first_name
		? t('wizardGreetingNamed', {name: user.first_name})
		: t('wizardGreeting');

	const activeIntroText = wizardWhisper ? whisperTyped.visibleText : greetingText;

	return (
		<section className={styles.altarSection} aria-labelledby="altar-heading">
			<div className="container">
				<div className={styles.masthead}>
					<PixelType
						name="hero.brand"
						locale={locale}
						text={t('title')}
						as="h1"
						id="altar-heading"
						className={styles.pixelBrand}
					/>
					<p className={styles.heroSub}>{t('subtitle')}</p>
				</div>

				{/* CENTER STAGE: Magician Aurelius + Unified Two-Ritual Chamber */}
				<div className={`grimoire-frame ${styles.oracleStage}`}>
					<WizardStage
						state={wizardState}
						name={t('wizardName')}
						title={t('wizardTitle')}
						statusLabel={statusLabel}
						moodEmoji={moodEmoji}
						tapAria={t('wizardTapAria')}
						whispers={whispers}
						onTapWhisper={(whisper) => {
							setWizardWhisper({text: whisper, emoji: '✨'});
						}}
					/>

					<div className={styles.dialogueColumn}>
						{/* Two Solid Ritual Forms Switcher */}
						<div
							className={styles.modeSwitch}
							role="tablist"
							aria-label={t('ritualModeLabel')}
						>
							<button
								type="button"
								role="tab"
								aria-selected={ritualMode === 'spread'}
								onClick={() => handleSwitchMode('spread')}
								className={`${styles.modeTab} ${ritualMode === 'spread' ? styles.modeTabSpreadActive : ''}`}
							>
								<span aria-hidden="true">🃏</span>
								<span>{t('ritualModeSpread')}</span>
							</button>
							<button
								type="button"
								role="tab"
								aria-selected={ritualMode === 'ask'}
								onClick={() => handleSwitchMode('ask')}
								className={`${styles.modeTab} ${ritualMode === 'ask' ? styles.modeTabAskActive : ''}`}
							>
								<span aria-hidden="true">🔮</span>
								<span>{t('ritualModeAsk')}</span>
							</button>
						</div>

						{/* Aurelius Speech Bubble */}
						<div className={styles.speechBubble} role="status" aria-live="polite">
							<span className={styles.bubblePointer} aria-hidden="true" />

							{ritualMode === 'ask' ? (
								askHistory.length === 0 && !askLoading ? (
									<p className="oracle-voice">
										{wizardWhisper
											? whisperTyped.visibleText
											: t('directAskIntro')}
									</p>
								) : (
									<div className={styles.chatThread}>
										{askHistory.map((msg, idx) => {
											const isLastWizard =
												msg.role === 'wizard' &&
												msg.text === lastWizardAsk &&
												idx === askHistory.length - 1;
											return (
												<div
													key={`${msg.createdAt}-${idx}`}
													className={
														msg.role === 'user'
															? styles.chatBubbleUser
															: styles.chatBubbleWizard
													}
												>
													{isLastWizard ? askTyped.visibleText : msg.text}
													{isLastWizard && !askTyped.done ? (
														<span
															className={styles.cursorBlock}
															aria-hidden="true"
														/>
													) : null}
												</div>
											);
										})}
										{askLoading ? (
											<p className="oracle-voice">
												🔮 {t('consultingStatus')}
												<span
													className={styles.cursorBlock}
													aria-hidden="true"
												/>
											</p>
										) : null}
									</div>
								)
							) : phase === 'shuffling' ? (
								<div className={styles.shufflingInline}>
									<div className={styles.shuffleCards}>
										<div className={styles.shuffleCardAnim} />
										<div className={styles.shuffleCardAnim} />
										<div className={styles.shuffleCardAnim} />
									</div>
									<p className="oracle-voice">🃏 {t('shufflingStatus')}</p>
								</div>
							) : consulting ? (
								<p className="oracle-voice">
									🔮 {t('consultingStatus')}
									<span className={styles.cursorBlock} aria-hidden="true" />
								</p>
							) : reading ? (
								<div className={styles.unifiedReading}>
									<div className={styles.readingMetaRow}>
										<span className="tag tag-purple">
											{reading.lunarGlyph} {reading.lunarLabel}
										</span>
										<span className="tag tag-gold">
											{ELEMENT_LABELS[locale][reading.elemental.dominant]}
										</span>
										{reading.verdict ? (
											<span
												className={`tag ${reading.verdict === 'yes' ? 'tag-gold' : 'tag-purple'}`}
											>
												{reading.verdict === 'yes'
													? `✦ ${t('verdictYes')}`
													: reading.verdict === 'no'
														? `☾ ${t('verdictNo')}`
														: `⚖ ${t('verdictConditional')}`}
											</span>
										) : null}
									</div>

									<div className={styles.speechText}>
										{readingTyped.visibleText
											.split(/\n{2,}/)
											.map((para, idx, arr) => (
												<p key={idx} className="oracle-voice">
													{para}
													{!readingTyped.done &&
													idx === arr.length - 1 ? (
														<span
															className={styles.cursorBlock}
															aria-hidden="true"
														/>
													) : null}
												</p>
											))}
									</div>

									{!readingTyped.done ? (
										<button
											type="button"
											onClick={readingTyped.skip}
											className={styles.skipBtn}
										>
											{t('skipAnimationBtn')} →
										</button>
									) : null}

									<div className={styles.inlineCardRefs}>
										{drawn.map((item) => {
											const card = cardMap.get(item.slug);
											if (!card) return null;
											return (
												<Link
													key={card.slug}
													href={`/deck/${card.slug}`}
													className={`tag ${item.reversed ? 'tag-purple' : 'tag-gold'}`}
												>
													{card.roman} · {card.copy.name}{' '}
													{item.reversed ? '↻' : ''}
												</Link>
											);
										})}
									</div>

									{reading.positions.length > 1 ? (
										<details className={styles.notesToggle}>
											<summary className={styles.notesSummary}>
												{t('showBreakdownLabel')}
											</summary>
											<ul className={styles.notesList}>
												{reading.positions.map((pos, idx) => (
													<li key={`${pos.positionLabel}-${idx}`}>
														<strong>
															{pos.positionLabel} — {pos.cardTitle}:
														</strong>{' '}
														{pos.reading}
													</li>
												))}
											</ul>
										</details>
									) : null}
								</div>
							) : phase === 'picking' ? (
								<p className="oracle-voice">
									✨{' '}
									{t('deckReadyPrompt', {
										picked: drawn.length,
										total: activeSpread.cardCount,
									})}
								</p>
							) : (
								<p className="oracle-voice">
									{activeIntroText}
									{wizardWhisper && !whisperTyped.done ? (
										<span className={styles.cursorBlock} aria-hidden="true" />
									) : null}
								</p>
							)}
						</div>

						{/* RITUAL 1: Card Spread Setup / Controls */}
						{ritualMode === 'spread' ? (
							phase === 'setup' ? (
								<div className={styles.promptDeck}>
									<div
										className={styles.spreadTabs}
										role="radiogroup"
										aria-label={t('spreadLabel')}
									>
										{spreads.map((sp) => {
											const active = sp.id === spreadId;
											return (
												<button
													key={sp.id}
													type="button"
													role="radio"
													aria-checked={active}
													onClick={() => handleSelectSpread(sp.id)}
													className={`${styles.spreadTab} ${active ? styles.spreadTabActive : ''}`}
												>
													<SpreadPixelIcon spreadId={sp.id} size={18} />
													<span className={styles.spreadTabLabel}>
														<span>{sp.title}</span>
														<span className={styles.spreadCount}>
															[{sp.numeral} · {sp.cardCount}]
														</span>
													</span>
												</button>
											);
										})}
									</div>

									<div className={styles.questionRow}>
										<label htmlFor="seeker-question" className="sr-only">
											{t('questionLabel')}
										</label>
										<input
											id="seeker-question"
											type="text"
											maxLength={360}
											value={question}
											onChange={(e) => setQuestion(e.target.value)}
											onKeyDown={(e) => {
												if (e.key === 'Enter' && !e.shiftKey) {
													e.preventDefault();
													handleBeginShuffle();
												}
											}}
											placeholder={t('questionPlaceholder')}
											className="field"
										/>
									</div>

									<div
										className={styles.chipsRow}
										aria-label={t('sampleQuestionsLabel')}
									>
										{spreadChips.map((sample) => (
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

									<div className={styles.actionRow}>
										<button
											type="button"
											onClick={handleBeginShuffle}
											className="btn btn-gold"
										>
											<span aria-hidden="true">🃏</span>
											<span>{t('beginShuffleBtn')}</span>
										</button>
										{question ? (
											<button
												type="button"
												onClick={() => setQuestion('')}
												className={styles.clearLink}
											>
												{t('clearQuestion')}
											</button>
										) : null}
									</div>
								</div>
							) : (
								<div className={styles.actionRow}>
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
											<span aria-hidden="true">👁️</span>
											<span>{t('revealAllBtn')}</span>
										</button>
									) : null}
									{allRevealed && !reading && !consulting ? (
										<button
											type="button"
											onClick={() => void requestOracleReading(drawn)}
											className="btn btn-gold"
										>
											<span aria-hidden="true">🔮</span>
											<span>{t('consultWizardBtn')}</span>
										</button>
									) : null}
									{reading ? (
										<>
											<button
												type="button"
												onClick={handleSaveGrimoire}
												disabled={savedToGrimoire}
												className="btn btn-gold"
											>
												<span>
													{savedToGrimoire
														? t('savedGrimoireTag')
														: t('saveGrimoireBtn')}
												</span>
											</button>
											<button
												type="button"
												onClick={handleShareTelegram}
												className="btn btn-purple"
											>
												<span>↗ {t('shareTelegramBtn')}</span>
											</button>
											<button
												type="button"
												onClick={handleCopyReading}
												className="btn"
											>
												<span>
													{copied ? t('copiedTag') : t('copyReadingBtn')}
												</span>
											</button>
										</>
									) : null}
									<button type="button" onClick={handleReset} className="btn">
										<span>↺ {t('resetBtn')}</span>
									</button>
								</div>
							)
						) : (
							/* RITUAL 2: Direct Dialogue Form */
							<div className={styles.promptDeck}>
								<form
									className={styles.followUpForm}
									onSubmit={(e) => void handleSendDirectAsk(undefined, e)}
								>
									<label htmlFor="direct-ask-input" className="sr-only">
										{t('directAskLabel')}
									</label>
									<input
										id="direct-ask-input"
										type="text"
										maxLength={360}
										value={askInput}
										onChange={(e) => setAskInput(e.target.value)}
										placeholder={t('directAskPlaceholder')}
										className={`field ${styles.followUpInput}`}
									/>
									<button
										type="submit"
										disabled={askLoading || !askInput.trim()}
										className="btn btn-purple-solid"
									>
										<span>{t('directAskBtn')} →</span>
									</button>
								</form>

								<div className={styles.chipsRow}>
									{askChips.map((chip) => (
										<button
											key={chip}
											type="button"
											disabled={askLoading}
											className={`${styles.chipBtn} ${styles.chipBtnPurple}`}
											onClick={() => void handleSendDirectAsk(chip)}
										>
											{chip}
										</button>
									))}
								</div>

								{askHistory.length > 0 ? (
									<div className={styles.actionRow}>
										<button
											type="button"
											onClick={handleDrawCardsForQuestion}
											className="btn btn-gold"
										>
											<span>🃏 {t('drawForQuestionBtn')}</span>
										</button>
										<button
											type="button"
											onClick={handleResetAsk}
											className={styles.clearLink}
										>
											{t('clearConversation')}
										</button>
									</div>
								) : null}
							</div>
						)}
					</div>
				</div>

				{/* Fan Ribbon (Card Spread Ritual) */}
				{ritualMode === 'spread' && phase === 'picking' && !allPicked ? (
					<div className={`grimoire-frame ${styles.fanChamber}`}>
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

				{/* Drawn Pixel Tarot Plates Grid */}
				{ritualMode === 'spread' && (phase === 'picking' || phase === 'reading') ? (
					<div className={styles.slotsGrid}>
						{activeSpread.positions.map((pos, posIdx) => {
							const item = drawn.find((d) => d.positionIndex === posIdx);
							const card = item ? cardMap.get(item.slug) : undefined;

							return (
								<div key={pos.id} className={styles.slotColumn}>
									<div className={styles.slotPositionHeader}>
										<span className={styles.slotNumber}>
											[{String(posIdx + 1).padStart(2, '0')}]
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
														className={`${styles.cardArt} pixelated ${item.reversed ? styles.cardArtReversed : ''}`}
													/>
												</span>
											</button>
										)}
									</div>

									{item?.revealed && card ? (
										<div className={styles.cardCaption}>
											<span
												className={`tag ${item.reversed ? 'tag-purple' : 'tag-gold'}`}
											>
												{card.roman} ·{' '}
												{item.reversed
													? `↻ ${t('reversedTag')}`
													: t('uprightTag')}
											</span>
											<Link
												href={`/deck/${card.slug}`}
												className={styles.cardNameLink}
											>
												{card.copy.name}
											</Link>
										</div>
									) : null}
								</div>
							);
						})}
					</div>
				) : null}

				{/* Post-Spread Follow-up Dialogue */}
				{ritualMode === 'spread' && reading ? (
					<div className={`grimoire-frame ${styles.followUpBox}`}>
						<div className={styles.followUpHeader}>
							<span className="status-dot status-dot--purple" aria-hidden="true" />
							<h2 className="mono" style={{color: 'var(--purple-text)'}}>
								{t('followUpHeading')}
							</h2>
						</div>

						{followUps.length > 0 ? (
							<div className={styles.chatThread} aria-live="polite">
								{followUps.map((msg, idx) => {
									const isLastWizard =
										msg.role === 'wizard' &&
										msg.text === lastWizardFollowUp &&
										idx === followUps.length - 1;
									return (
										<div
											key={`${msg.createdAt}-${idx}`}
											className={
												msg.role === 'user'
													? styles.chatBubbleUser
													: styles.chatBubbleWizard
											}
										>
											{isLastWizard ? followUpTyped.visibleText : msg.text}
											{isLastWizard && !followUpTyped.done ? (
												<span
													className={styles.cursorBlock}
													aria-hidden="true"
												/>
											) : null}
										</div>
									);
								})}
							</div>
						) : null}

						{followUpLoading ? (
							<p className="mono" style={{color: 'var(--purple-text)'}}>
								🔮 {t('followUpThinking')}
							</p>
						) : null}

						<div className={styles.chipsRow}>
							{followUpChips.map((sug) => (
								<button
									key={sug}
									type="button"
									disabled={followUpLoading}
									className={`${styles.chipBtn} ${styles.chipBtnPurple}`}
									onClick={() => void handleSendFollowUp(sug)}
								>
									{sug}
								</button>
							))}
						</div>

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
								className="btn btn-purple-solid"
							>
								{t('followUpSendBtn')} →
							</button>
						</form>
					</div>
				) : null}
			</div>
		</section>
	);
}
