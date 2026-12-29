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
	type TarotElement,
	type TarotSuit,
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
import {SITE, getSiteUrl} from '@/lib/site';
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
		reversed: cryptoRandomInt(100) < 28,
	}));
}

function suitTagClass(suit: TarotSuit): string {
	switch (suit) {
		case 'wands':
			return 'tag-cinnabar';
		case 'cups':
		case 'swords':
			return 'tag-azure';
		case 'pentacles':
			return 'tag-sage';
		default:
			return 'tag-gold';
	}
}

function elementTagClass(el: TarotElement): string {
	switch (el) {
		case 'fire':
			return 'tag-cinnabar';
		case 'water':
		case 'air':
			return 'tag-azure';
		case 'earth':
			return 'tag-sage';
		default:
			return 'tag-gold';
	}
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

const SAMPLE_EMOJIS = ['💕', '💼', '⚖️', '🌙', '🕯️'];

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

	// Direct pre-spread wizard chat & tap whisper
	const [wizardBubbleOverride, setWizardBubbleOverride] = useState<{
		text: string;
		emoji: string;
	} | null>(null);
	const [askLoading, setAskLoading] = useState(false);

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
	const overrideTyped = useTypewriter(wizardBubbleOverride?.text ?? '', 14);

	const wizardState: WizardState = useMemo(() => {
		if (phase === 'shuffling') return 'shuffling';
		if (consulting || askLoading || followUpLoading) return 'casting';
		if (reading && !readingTyped.done) return 'speaking';
		if (lastWizardFollowUp && !followUpTyped.done) return 'speaking';
		if (wizardBubbleOverride && !overrideTyped.done) return 'speaking';
		if (phase === 'picking') return 'picking';
		return 'idle';
	}, [
		phase,
		consulting,
		askLoading,
		followUpLoading,
		reading,
		readingTyped.done,
		lastWizardFollowUp,
		followUpTyped.done,
		wizardBubbleOverride,
		overrideTyped.done,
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
		if (phase === 'shuffling') return '🃏';
		if (consulting || askLoading || followUpLoading) return '🔮';
		if (followUpMood) return followUpMood;
		if (reading) return reading.moodEmoji || '✨';
		if (wizardBubbleOverride) return wizardBubbleOverride.emoji;
		if (phase === 'picking') return '✨';
		return '🌙';
	}, [
		phase,
		consulting,
		askLoading,
		followUpLoading,
		followUpMood,
		reading,
		wizardBubbleOverride,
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
		setWizardBubbleOverride(null);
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

	const handleDirectAsk = async () => {
		const trimmed = question.trim();
		if (!trimmed || askLoading) return;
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
				}),
			});
			if (!res.ok) throw new Error('Ask failed');
			const data = (await res.json()) as OracleFollowUpResponse;
			setWizardBubbleOverride({
				text: data.answer,
				emoji: data.moodEmoji || '✨',
			});
			triggerHaptic({type: 'notification', status: 'success'});
		} catch {
			triggerHaptic({type: 'notification', status: 'error'});
		} finally {
			setAskLoading(false);
		}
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
			setWizardBubbleOverride(null);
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
		setWizardBubbleOverride(null);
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
		setWizardBubbleOverride(null);
		setSavedToGrimoire(false);
	};

	const suggestions = t.raw('followUpSuggestions') as string[];
	const whispers = t.raw('wizardTapWhispers') as string[];

	const greetingText = user?.first_name
		? t('wizardGreetingNamed', {name: user.first_name})
		: t('wizardGreeting');

	const activeIntroText = wizardBubbleOverride ? overrideTyped.visibleText : greetingText;

	return (
		<section className={styles.altarSection} aria-labelledby="altar-heading">
			<div className="container">
				{/* NOCTRA-inspired observatory masthead with corner coordinates */}
				<div className={styles.masthead}>
					<div className={styles.coordBar}>
						<span className="coord">[{SITE.coordinates}]</span>
						<span className={styles.pigmentStrip} aria-hidden="true">
							<span className={styles.dotGold} />
							<span className={styles.dotAzure} />
							<span className={styles.dotCinnabar} />
							<span className={styles.dotSage} />
						</span>
						<span className="coord">
							{t('lunarPrefix')}: {lunarSummary}
						</span>
					</div>

					<div className={styles.brandHero}>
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
				</div>

				{/* CENTER STAGE: Animated Wizard Aurelius + Unified Dialogue Box */}
				<div className={`grimoire-frame ${styles.oracleStage}`}>
					<WizardStage
						state={wizardState}
						name={t('wizardName')}
						title={t('wizardTitle')}
						statusLabel={statusLabel}
						moodEmoji={moodEmoji}
						reactions={reading?.reactions}
						tapAria={t('wizardTapAria')}
						whispers={whispers}
						onTapWhisper={(whisper) => {
							setWizardBubbleOverride({text: whisper, emoji: '✨'});
						}}
					/>

					<div className={styles.dialogueColumn}>
						<div className={styles.speechBubble} role="status" aria-live="polite">
							<span className={styles.bubblePointer} aria-hidden="true" />

							{phase === 'shuffling' ? (
								<div className={styles.shufflingInline}>
									<div className={styles.shuffleCards}>
										<div className={styles.shuffleCardAnim} />
										<div className={styles.shuffleCardAnim} />
										<div className={styles.shuffleCardAnim} />
									</div>
									<p className="oracle-voice">🃏 {t('shufflingStatus')}</p>
								</div>
							) : consulting || askLoading ? (
								<div className={styles.castingLine}>
									<p className="oracle-voice">
										🔮 {t('consultingStatus')}
										<span className={styles.cursorBlock} aria-hidden="true" />
									</p>
								</div>
							) : reading ? (
								<div className={styles.unifiedReading}>
									<div className={styles.readingMetaRow}>
										<span className="tag tag-azure">
											{reading.lunarGlyph} {reading.lunarLabel}
										</span>
										<span
											className={`tag ${elementTagClass(reading.elemental.dominant)}`}
										>
											{ELEMENT_LABELS[locale][reading.elemental.dominant]}
										</span>
										{reading.verdict ? (
											<span
												className={`tag ${
													reading.verdict === 'yes'
														? 'tag-sage'
														: reading.verdict === 'no'
															? 'tag-cinnabar'
															: 'tag-azure'
												}`}
											>
												{reading.verdict === 'yes'
													? `✅ ${t('verdictYes')}`
													: reading.verdict === 'no'
														? `🌑 ${t('verdictNo')}`
														: `⚖️ ${t('verdictConditional')}`}
											</span>
										) : null}
										<span
											className={`tag ${reading.engineMode === 'llm' ? 'tag-sage' : ''}`}
										>
											{reading.engineMode === 'llm'
												? `● ${t('engineLiveTag')}`
												: `◆ ${t('engineSymbolicTag')}`}
										</span>
									</div>

									{/* ONE unified, flowing monologue from Wizard Aurelius */}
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

									{/* Compact inline card references */}
									<div className={styles.inlineCardRefs}>
										<span className="coord">{t('drawnPlatesLabel')}:</span>
										{drawn.map((item) => {
											const card = cardMap.get(item.slug);
											if (!card) return null;
											return (
												<Link
													key={card.slug}
													href={`/deck/${card.slug}`}
													className={`tag ${suitTagClass(card.suit)}`}
												>
													{card.roman} · {card.copy.name}{' '}
													{item.reversed ? '↻' : ''}
												</Link>
											);
										})}
									</div>

									{/* Optional collapsed breakdown if user wants raw position notes */}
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
									{wizardBubbleOverride && !overrideTyped.done ? (
										<span className={styles.cursorBlock} aria-hidden="true" />
									) : null}
								</p>
							)}
						</div>

						{/* Setup Controls right beneath Aurelius's speech bubble */}
						{phase === 'setup' ? (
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
									{SAMPLE_QUESTIONS[locale].map((sample, idx) => (
										<button
											key={sample}
											type="button"
											className={styles.chipBtn}
											onClick={() => {
												setQuestion(sample);
												triggerHaptic({type: 'selection'});
											}}
										>
											<span aria-hidden="true">
												{SAMPLE_EMOJIS[idx % SAMPLE_EMOJIS.length]}
											</span>{' '}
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
									<button
										type="button"
										onClick={() => void handleDirectAsk()}
										disabled={!question.trim() || askLoading}
										className="btn btn-azure"
									>
										<span aria-hidden="true">💬</span>
										<span>{t('askDirectlyBtn')}</span>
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
											<span aria-hidden="true">📖</span>
											<span>
												{savedToGrimoire
													? t('savedGrimoireTag')
													: t('saveGrimoireBtn')}
											</span>
										</button>
										<button
											type="button"
											onClick={handleShareTelegram}
											className="btn btn-azure"
										>
											<span aria-hidden="true">↗</span>
											<span>{t('shareTelegramBtn')}</span>
										</button>
										<button
											type="button"
											onClick={handleCopyReading}
											className="btn"
										>
											<span aria-hidden="true">⎘</span>
											<span>
												{copied ? t('copiedTag') : t('copyReadingBtn')}
											</span>
										</button>
									</>
								) : null}
								<button type="button" onClick={handleReset} className="btn">
									<span aria-hidden="true">↺</span>
									<span>{t('resetBtn')}</span>
								</button>
							</div>
						)}
					</div>
				</div>

				{/* Fan Ribbon (when picking from the 78 pixel plates) */}
				{phase === 'picking' && !allPicked ? (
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

				{/* Drawn Pixel Tarot Plates Stage */}
				{phase === 'picking' || phase === 'reading' ? (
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
												className={`tag ${item.reversed ? 'tag-cinnabar' : suitTagClass(card.suit)}`}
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

				{/* Follow-up Dialogue directly with Aurelius */}
				{reading ? (
					<div className={`grimoire-frame ${styles.followUpBox}`}>
						<div className={styles.followUpHeader}>
							<span className="status-dot status-dot--gold" aria-hidden="true" />
							<h2 className="mono" style={{color: 'var(--accent-text)'}}>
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
							<p className="mono" style={{color: 'var(--azure-text)'}}>
								🔮 {t('followUpThinking')}
							</p>
						) : null}

						<div className={styles.chipsRow}>
							{suggestions.map((sug) => (
								<button
									key={sug}
									type="button"
									disabled={followUpLoading}
									className={styles.chipBtn}
									onClick={() => void handleSendFollowUp(sug)}
								>
									✨ {sug}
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
								className="btn btn-gold"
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
