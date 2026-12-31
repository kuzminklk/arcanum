'use client';

import {useMemo, useRef, useState, type FormEvent} from 'react';
import {useTranslations} from 'next-intl';
import type {Locale} from '@/i18n/routing';
import {
	SAMPLE_QUESTIONS,
	getDeck,
	getSpreads,
	type DrawnCardState,
	type SpreadId,
	type TarotCard,
} from '@/content/tarot';
import {PixelType} from '@/components/brand/PixelType';
import {
	PixelArrowIcon,
	PixelBookIcon,
	PixelCardsIcon,
	PixelCheckIcon,
	PixelCopyIcon,
	PixelDownloadIcon,
	PixelEyeIcon,
	PixelOrbIcon,
	PixelResetIcon,
	PixelShareIcon,
	PixelSparkIcon,
	type WizardMood,
} from '@/components/brand/PixelIcons';
import {WizardStage, type WizardState} from '@/components/altar/WizardStage';
import {SpreadSetupPanel} from '@/components/altar/SpreadSetupPanel';
import {DeckFanRibbon} from '@/components/altar/DeckFanRibbon';
import {SpreadBoard} from '@/components/altar/SpreadBoard';
import {CardPeekModal, type PeekCardItem} from '@/components/altar/CardPeekModal';
import {OracleReadingView} from '@/components/altar/OracleReadingView';
import {DirectAskPanel} from '@/components/altar/DirectAskPanel';
import {useTypewriter} from '@/components/altar/useTypewriter';
import {useTelegram} from '@/components/telegram/TelegramProvider';
import {saveGrimoireEntry, type OracleChatMessage} from '@/lib/grimoire-storage';
import type {
	OracleCardPayload,
	OracleFollowUpResponse,
	OracleReadingResponse,
} from '@/lib/oracle-engine';
import {exportReadingCardPng} from '@/lib/reading-card-export';
import {SITE, getSiteUrl} from '@/lib/site';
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

interface RitualAltarProps {
	locale: Locale;
	initialSpread?: string;
	initialCardSlug?: string;
}

export function RitualAltar({locale, initialSpread, initialCardSlug}: RitualAltarProps) {
	const t = useTranslations('altar');
	const {user, startParam} = useTelegram();
	const chamberRef = useRef<HTMLDivElement>(null);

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
	const [readingError, setReadingError] = useState(false);
	const [readingId, setReadingId] = useState<string | null>(null);
	const [savedToGrimoire, setSavedToGrimoire] = useState(false);
	const [copied, setCopied] = useState(false);
	const [exportingImage, setExportingImage] = useState(false);
	const [peekPositionIndex, setPeekPositionIndex] = useState<number | null>(null);

	// Direct dialogue ritual state
	const [askInput, setAskInput] = useState('');
	const [askHistory, setAskHistory] = useState<OracleChatMessage[]>([]);
	const [askLoading, setAskLoading] = useState(false);
	const [askError, setAskError] = useState(false);
	const [lastAskedText, setLastAskedText] = useState('');

	// Tap whisper override
	const [wizardWhisper, setWizardWhisper] = useState<string | null>(null);

	// Post-spread follow-up dialogue
	const [followUps, setFollowUps] = useState<OracleChatMessage[]>([]);
	const [usedFollowUpChips, setUsedFollowUpChips] = useState<string[]>([]);
	const [followUpInput, setFollowUpInput] = useState('');
	const [followUpLoading, setFollowUpLoading] = useState(false);
	const [followUpError, setFollowUpError] = useState(false);
	const [lastFollowUpText, setLastFollowUpText] = useState('');

	const activeSpread = useMemo(
		() => spreads.find((s) => s.id === spreadId) ?? spreads[1],
		[spreads, spreadId],
	);

	const allPicked = drawn.length === activeSpread.cardCount;
	const allRevealed = allPicked && drawn.every((d) => d.revealed);

	const unifiedText = reading ? reading.unifiedMessage || reading.synthesis : '';
	const readingTyped = useTypewriter(unifiedText, 15);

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

	const whisperTyped = useTypewriter(wizardWhisper ?? '', 14);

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

	const wizardMood: WizardMood = useMemo(() => {
		if (ritualMode === 'spread' && phase === 'shuffling') return 'cards';
		if (consulting || askLoading || followUpLoading) return 'orb';
		if (ritualMode === 'ask' && askHistory.length > 0) return 'spark';
		if (ritualMode === 'spread' && reading) {
			if (reading.verdict) return reading.verdict;
			return reading.elemental.dominant;
		}
		if (wizardWhisper) return 'spark';
		if (ritualMode === 'spread' && phase === 'picking') return 'cards';
		return 'moon';
	}, [
		ritualMode,
		phase,
		consulting,
		askLoading,
		followUpLoading,
		askHistory.length,
		reading,
		wizardWhisper,
	]);

	const currentStep = phase === 'setup' ? 1 : phase === 'reading' || reading ? 3 : 2;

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
		setReadingError(false);
		setPhase('reading');
		setWizardWhisper(null);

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
			setReadingError(true);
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
		setAskError(false);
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
			triggerHaptic({type: 'notification', status: 'success'});
		} catch {
			setAskError(true);
			triggerHaptic({type: 'notification', status: 'error'});
		} finally {
			setAskLoading(false);
		}
	};

	const handleDrawCardsForQuestion = () => {
		if (phase !== 'setup') {
			setPhase('setup');
			setDrawn([]);
			setPickedIndices([]);
			setReading(null);
			setReadingError(false);
			setReadingId(null);
			setFollowUps([]);
			setUsedFollowUpChips([]);
			setFollowUpError(false);
			setSavedToGrimoire(false);
		}
		if (lastAskedText) {
			setQuestion(lastAskedText);
		}
		setWizardWhisper(null);
		setRitualMode('spread');
		triggerHaptic({type: 'selection'});
	};

	const handleSelectSpread = (nextId: SpreadId) => {
		if (phase !== 'setup') {
			setPhase('setup');
			setDrawn([]);
			setPickedIndices([]);
			setReading(null);
			setReadingError(false);
			setFollowUps([]);
			setUsedFollowUpChips([]);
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
		setReadingError(false);
		setReadingId(null);
		setFollowUps([]);
		setUsedFollowUpChips([]);
		setSavedToGrimoire(false);
		setWizardWhisper(null);
		setDrawn([]);
		setPickedIndices([]);

		const slugs = deck.map((c) => c.slug);
		const pinned =
			initialCardSlug && cardMap.has(initialCardSlug) ? initialCardSlug : undefined;
		const nextDeck = shuffleFullDeck(slugs, pinned);
		setShuffledDeck(nextDeck);

		// Keep chamber top comfortably visible below sticky header (never clipping controls)
		chamberRef.current?.scrollIntoView({behavior: 'smooth', block: 'nearest'});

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
		const unrevealed = drawn.filter((d) => !d.revealed);
		const reducedMotion =
			typeof window !== 'undefined' &&
			window.matchMedia('(prefers-reduced-motion: reduce)').matches;

		if (reducedMotion || unrevealed.length <= 1) {
			const nextDrawn = drawn.map((item) => ({...item, revealed: true}));
			setDrawn(nextDrawn);
			if (nextDrawn.length === activeSpread.cardCount && !reading) {
				void requestOracleReading(nextDrawn);
			}
			return;
		}

		// Crisp staggered cascade flip (130ms per plate)
		const completed = drawn.map((item) => ({...item, revealed: true}));
		unrevealed.forEach((target, stepIdx) => {
			window.setTimeout(() => {
				setDrawn((prev) =>
					prev.map((item) =>
						item.positionIndex === target.positionIndex
							? {...item, revealed: true}
							: item,
					),
				);
				if (stepIdx > 0) {
					triggerHaptic({type: 'selection'});
				}
			}, stepIdx * 130);
		});

		if (completed.length === activeSpread.cardCount && !reading) {
			window.setTimeout(
				() => {
					void requestOracleReading(completed);
				},
				unrevealed.length * 130 + 180,
			);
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

	const handleExportReadingImage = async () => {
		if (!reading || exportingImage) return;
		setExportingImage(true);
		triggerHaptic({type: 'selection'});
		try {
			const cards = drawn.map((item) => {
				const card = cardMap.get(item.slug) ?? deck[0];
				const pos = activeSpread.positions[item.positionIndex] ?? activeSpread.positions[0];
				return {
					imageUrl: card.image,
					roman: card.roman,
					name: card.copy.name,
					positionLabel: pos.label,
					reversed: item.reversed,
				};
			});
			const ok = await exportReadingCardPng({
				brandTitle: SITE.brand[locale],
				spreadTitle: activeSpread.title,
				lunarLabel: reading.lunarLabel,
				question,
				excerpt: reading.unifiedMessage || reading.counsel || reading.synthesis,
				reversedTag: t('reversedTag'),
				uprightTag: t('uprightTag'),
				footerNote: `${SITE.coordinates} · RWS 1909`,
				cards,
			});
			if (ok) {
				triggerHaptic({type: 'notification', status: 'success'});
			}
		} finally {
			setExportingImage(false);
		}
	};

	const handleSendFollowUp = async (textOverride?: string, e?: FormEvent) => {
		e?.preventDefault();
		const askText = (textOverride ?? followUpInput).trim();
		if (!askText || !reading || followUpLoading) return;

		if (textOverride) {
			setUsedFollowUpChips((prev) =>
				prev.includes(textOverride) ? prev : [...prev, textOverride],
			);
		}

		const userTurn: OracleChatMessage = {
			role: 'user',
			text: askText,
			createdAt: new Date().toISOString(),
		};
		const updatedBefore = [...followUps, userTurn];
		setFollowUps(updatedBefore);
		setLastFollowUpText(askText);
		setFollowUpError(false);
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
			if (savedToGrimoire && readingId) {
				persistEntry(reading, finalThread, readingId);
			}
			triggerHaptic({type: 'notification', status: 'success'});
		} catch {
			setFollowUpError(true);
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
		setReadingError(false);
		setReadingId(null);
		setFollowUps([]);
		setUsedFollowUpChips([]);
		setFollowUpError(false);
		setWizardWhisper(null);
		setSavedToGrimoire(false);
	};

	const handleResetAsk = () => {
		triggerHaptic({type: 'selection'});
		setAskHistory([]);
		setAskError(false);
		setLastAskedText('');
		setWizardWhisper(null);
	};

	const spreadChips = SAMPLE_QUESTIONS[locale].slice(0, 3);
	const askChips = t.raw('directAskSuggestions') as string[];
	const availableFollowUpChips = (t.raw('followUpSuggestions') as string[]).filter(
		(sug) => !usedFollowUpChips.includes(sug),
	);
	const whispers = t.raw('wizardTapWhispers') as string[];
	const positionLabels = useMemo(
		() => activeSpread.positions.map((p) => p.label),
		[activeSpread],
	);

	const revealedPeekItems = useMemo<Array<PeekCardItem & {positionIndex: number}>>(() => {
		return drawn
			.filter((d) => d.revealed)
			.sort((a, b) => a.positionIndex - b.positionIndex)
			.map((item) => {
				const card = cardMap.get(item.slug);
				if (!card) return null;
				return {
					positionIndex: item.positionIndex,
					card,
					reversed: item.reversed,
					positionLabel: positionLabels[item.positionIndex] ?? '',
				};
			})
			.filter((x): x is PeekCardItem & {positionIndex: number} => x !== null);
	}, [drawn, cardMap, positionLabels]);

	const activePeekIdx =
		peekPositionIndex === null
			? -1
			: revealedPeekItems.findIndex((item) => item.positionIndex === peekPositionIndex);

	const greetingText = user?.first_name
		? t('wizardGreetingNamed', {name: user.first_name})
		: t('wizardGreeting');

	const activeIntroText = wizardWhisper ? whisperTyped.visibleText : greetingText;

	return (
		<section className={styles.altarSection} aria-labelledby="altar-heading">
			<div className="container">
				{/* NOCTRA-inspired Observatory Hero Masthead with flanking telemetry */}
				<div className={styles.masthead}>
					<div className={styles.mastheadRow}>
						<span className={styles.mastheadSide} aria-hidden="true">
							{SITE.coordinates}
						</span>
						<PixelType
							name="hero.brand"
							locale={locale}
							text={t('title')}
							as="h1"
							id="altar-heading"
							className={styles.pixelBrand}
						/>
						<span
							className={`${styles.mastheadSide} ${styles.mastheadSideRight}`}
							aria-hidden="true"
						>
							78 · RWS 1909
						</span>
					</div>
					<p className={styles.heroSub}>{t('subtitle')}</p>
				</div>

				{/* CENTER STAGE: Magician Aurelius + Unified Two-Ritual Chamber */}
				<div
					ref={chamberRef}
					id="ritual-chamber"
					className={`grimoire-frame ${styles.oracleStage}`}
				>
					<WizardStage
						state={wizardState}
						name={t('wizardName')}
						title={t('wizardTitle')}
						statusLabel={statusLabel}
						mood={wizardMood}
						tapAria={t('wizardTapAria')}
						whispers={whispers}
						onTapWhisper={(whisper) => setWizardWhisper(whisper)}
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
								<PixelCardsIcon size={16} />
								<span>{t('ritualModeSpread')}</span>
							</button>
							<button
								type="button"
								role="tab"
								aria-selected={ritualMode === 'ask'}
								onClick={() => handleSwitchMode('ask')}
								className={`${styles.modeTab} ${ritualMode === 'ask' ? styles.modeTabAskActive : ''}`}
							>
								<PixelOrbIcon size={16} />
								<span>{t('ritualModeAsk')}</span>
							</button>
						</div>

						{/* 3-Step Ritual Progress Indicator (Card Spread mode) */}
						{ritualMode === 'spread' ? (
							<ol className={styles.stepper} aria-label={t('ritualModeSpread')}>
								{[
									{step: 1, label: t('stepIntent')},
									{step: 2, label: t('stepDraw')},
									{step: 3, label: t('stepReading')},
								].map((s) => {
									const isActive = currentStep === s.step;
									const isDone = currentStep > s.step;
									return (
										<li
											key={s.step}
											className={`${styles.stepItem} ${
												isActive
													? styles.stepActive
													: isDone
														? styles.stepDone
														: ''
											}`}
										>
											<span className={styles.stepNum}>0{s.step}</span>
											<span>{s.label}</span>
										</li>
									);
								})}
							</ol>
						) : null}

						{/* Aurelius Speech Bubble */}
						<div
							className={`${styles.speechBubble} ${
								ritualMode === 'ask' && (askHistory.length > 0 || askLoading)
									? styles.speechBubbleChat
									: ''
							}`}
							role="status"
							aria-live="polite"
						>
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
										{!askTyped.done && lastWizardAsk ? (
											<button
												type="button"
												onClick={askTyped.skip}
												className={styles.skipBtn}
											>
												<span>{t('skipAnimationBtn')}</span>
												<PixelArrowIcon direction="right" size={12} />
											</button>
										) : null}
										{askLoading ? (
											<p className={`oracle-voice ${styles.statusLine}`}>
												<PixelOrbIcon size={16} />
												<span>{t('consultingStatus')}</span>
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
									<p className="oracle-voice">{t('shufflingStatus')}</p>
								</div>
							) : consulting ? (
								<p className={`oracle-voice ${styles.statusLine}`}>
									<PixelOrbIcon size={16} />
									<span>{t('consultingStatus')}</span>
									<span className={styles.cursorBlock} aria-hidden="true" />
								</p>
							) : readingError ? (
								<div className={styles.errorBanner} role="alert">
									<div>
										<strong className="mono">{t('oracleErrorTitle')}</strong>
										<p className={styles.errorBody}>{t('oracleErrorBody')}</p>
									</div>
									<button
										type="button"
										onClick={() => void requestOracleReading(drawn)}
										className="btn btn-gold btn--sm"
									>
										{t('retryBtn')}
									</button>
								</div>
							) : reading ? (
								<OracleReadingView
									locale={locale}
									reading={reading}
									visibleText={readingTyped.visibleText}
									typingDone={readingTyped.done}
									onSkipTyping={readingTyped.skip}
									drawn={drawn}
									cardMap={cardMap}
									onInspectCard={(positionIndex) =>
										setPeekPositionIndex(positionIndex)
									}
								/>
							) : phase === 'picking' ? (
								<p className={`oracle-voice ${styles.statusLine}`}>
									<PixelSparkIcon size={16} />
									<span>
										{t('deckReadyPrompt', {
											picked: drawn.length,
											total: activeSpread.cardCount,
										})}
									</span>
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
								<SpreadSetupPanel
									spreads={spreads}
									activeSpread={activeSpread}
									spreadId={spreadId}
									question={question}
									sampleQuestions={spreadChips}
									onSelectSpread={handleSelectSpread}
									onChangeQuestion={setQuestion}
									onBeginShuffle={handleBeginShuffle}
								/>
							) : (
								<div className={styles.actionRow}>
									{allPicked && !allRevealed ? (
										<button
											type="button"
											onClick={handleRevealAll}
											className="btn btn-gold"
										>
											<PixelEyeIcon size={15} />
											<span>{t('revealAllBtn')}</span>
										</button>
									) : null}
									{allRevealed && !reading && !consulting ? (
										<button
											type="button"
											onClick={() => void requestOracleReading(drawn)}
											className="btn btn-gold"
										>
											<PixelOrbIcon size={15} />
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
												{savedToGrimoire ? (
													<PixelCheckIcon size={15} />
												) : (
													<PixelBookIcon size={15} />
												)}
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
												<PixelShareIcon size={14} />
												<span>{t('shareTelegramBtn')}</span>
											</button>
											<button
												type="button"
												onClick={() => void handleExportReadingImage()}
												disabled={exportingImage}
												className="btn"
											>
												<PixelDownloadIcon size={14} />
												<span>
													{exportingImage
														? t('downloadingImage')
														: t('downloadImageBtn')}
												</span>
											</button>
											<button
												type="button"
												onClick={handleCopyReading}
												className="btn"
											>
												{copied ? (
													<PixelCheckIcon size={14} />
												) : (
													<PixelCopyIcon size={14} />
												)}
												<span>
													{copied ? t('copiedTag') : t('copyReadingBtn')}
												</span>
											</button>
										</>
									) : null}
									<button type="button" onClick={handleReset} className="btn">
										<PixelResetIcon size={14} />
										<span>{t('resetBtn')}</span>
									</button>
								</div>
							)
						) : (
							/* RITUAL 2: Direct Dialogue Form */
							<DirectAskPanel
								askInput={askInput}
								askLoading={askLoading}
								hasHistory={askHistory.length > 0}
								askError={askError}
								askChips={askChips}
								onChangeInput={setAskInput}
								onSubmit={(override, e) => void handleSendDirectAsk(override, e)}
								onRetry={() => void handleSendDirectAsk(lastAskedText)}
								onDrawForQuestion={handleDrawCardsForQuestion}
								onResetAsk={handleResetAsk}
							/>
						)}
					</div>
				</div>

				{/* 78-Card Pixel Fan Ribbon */}
				{ritualMode === 'spread' && phase === 'picking' && !allPicked ? (
					<DeckFanRibbon
						deckSlugs={shuffledDeck.map((item) => item.slug)}
						pickedIndices={pickedIndices}
						pickedCount={drawn.length}
						totalCount={activeSpread.cardCount}
						onPick={handlePickFromFan}
						onAutoPick={handleAutoPickRemaining}
					/>
				) : null}

				{/* Drawn Archival Tarot Plates Grid */}
				{ritualMode === 'spread' && (phase === 'picking' || phase === 'reading') ? (
					<SpreadBoard
						spread={activeSpread}
						drawn={drawn}
						cardMap={cardMap}
						onRevealCard={handleRevealCard}
						onInspectCard={(positionIndex) => setPeekPositionIndex(positionIndex)}
					/>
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
								{!followUpTyped.done && lastWizardFollowUp ? (
									<button
										type="button"
										onClick={followUpTyped.skip}
										className={styles.skipBtn}
									>
										<span>{t('skipAnimationBtn')}</span>
										<PixelArrowIcon direction="right" size={12} />
									</button>
								) : null}
							</div>
						) : null}

						{followUpLoading ? (
							<p
								className={`mono ${styles.statusLine}`}
								style={{color: 'var(--purple-text)'}}
							>
								<PixelOrbIcon size={15} />
								<span>{t('followUpThinking')}</span>
							</p>
						) : null}

						{followUpError ? (
							<div className={styles.errorBanner} role="alert">
								<div>
									<strong className="mono">{t('oracleErrorTitle')}</strong>
									<p className={styles.errorBody}>{t('oracleErrorBody')}</p>
								</div>
								<button
									type="button"
									onClick={() => void handleSendFollowUp(lastFollowUpText)}
									className="btn btn-purple btn--sm"
								>
									{t('retryBtn')}
								</button>
							</div>
						) : null}

						{availableFollowUpChips.length > 0 ? (
							<div className={styles.chipsRow}>
								{availableFollowUpChips.slice(0, 3).map((sug) => (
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
								className="btn btn-purple-solid"
							>
								<span>{t('followUpSendBtn')}</span>
								<PixelArrowIcon direction="right" size={13} />
							</button>
						</form>
					</div>
				) : null}
			</div>

			{/* In-place Multi-Card Inspection Sheet (preserves active spread reading) */}
			{activePeekIdx >= 0 ? (
				<CardPeekModal
					locale={locale}
					items={revealedPeekItems}
					activeIndex={activePeekIdx}
					onSelectIndex={(nextIdx) => {
						const target = revealedPeekItems[nextIdx];
						if (target) setPeekPositionIndex(target.positionIndex);
					}}
					onClose={() => setPeekPositionIndex(null)}
				/>
			) : null}
		</section>
	);
}
