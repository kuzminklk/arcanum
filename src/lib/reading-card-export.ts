/**
 * Client-side 1080×1350 Observatory Reading Plate PNG generator.
 * Runs 100% locally on the user's device via HTML5 Canvas — zero server upload, zero tracking.
 */

export interface ReadingCardExportItem {
	imageUrl: string;
	roman: string;
	name: string;
	positionLabel: string;
	reversed: boolean;
}

export interface ReadingCardExportPayload {
	brandTitle: string;
	spreadTitle: string;
	lunarLabel: string;
	question?: string;
	excerpt: string;
	reversedTag: string;
	uprightTag: string;
	footerNote: string;
	cards: ReadingCardExportItem[];
}

function loadImage(src: string): Promise<HTMLImageElement | null> {
	return new Promise((resolve) => {
		const img = new Image();
		img.crossOrigin = 'anonymous';
		img.onload = () => resolve(img);
		img.onerror = () => resolve(null);
		img.src = src;
	});
}

function wrapLines(
	ctx: CanvasRenderingContext2D,
	text: string,
	maxWidth: number,
	maxLines: number,
): string[] {
	const clean = text.replace(/\s+/g, ' ').trim();
	if (!clean) return [];
	const words = clean.split(' ');
	const lines: string[] = [];
	let current = '';

	for (const word of words) {
		const candidate = current ? `${current} ${word}` : word;
		if (ctx.measureText(candidate).width <= maxWidth || !current) {
			current = candidate;
		} else {
			lines.push(current);
			current = word;
			if (lines.length >= maxLines) break;
		}
	}
	if (current && lines.length < maxLines) {
		lines.push(current);
	}
	if (lines.length === maxLines && words.length > 0) {
		const joined = lines.join(' ');
		if (joined.length < clean.length - 4) {
			lines[maxLines - 1] = `${lines[maxLines - 1].replace(/[.,;:!?—-]+$/, '')}…`;
		}
	}
	return lines;
}

export async function exportReadingCardPng(payload: ReadingCardExportPayload): Promise<boolean> {
	const W = 1080;
	const H = 1350;
	const canvas = document.createElement('canvas');
	canvas.width = W;
	canvas.height = H;
	const ctx = canvas.getContext('2d');
	if (!ctx) return false;

	// Palette tokens (Nocturnal Pixel Arcana v6)
	const OBSIDIAN = '#121017';
	const RAISED = '#1b1724';
	const VELLUM = '#e9e2cc';
	const VELLUM_STRONG = '#faf5e8';
	const MUTED = '#a59bad';
	const GOLD = '#f0c43e';
	const GOLD_SOFT = 'rgba(240, 196, 62, 0.45)';
	const AMETHYST = '#c4a0f7';
	const AMETHYST_DEEP = '#4c2d5e';

	// 1. Background obsidian + subtle observatory grid dots
	ctx.fillStyle = OBSIDIAN;
	ctx.fillRect(0, 0, W, H);

	ctx.fillStyle = 'rgba(155, 99, 232, 0.14)';
	for (let y = 56; y < H - 48; y += 36) {
		for (let x = 56; x < W - 48; x += 36) {
			ctx.fillRect(x, y, 2, 2);
		}
	}

	// 2. Crisp double architectural border + corner registration gems
	ctx.strokeStyle = GOLD;
	ctx.lineWidth = 3;
	ctx.strokeRect(28, 28, W - 56, H - 56);
	ctx.strokeStyle = AMETHYST_DEEP;
	ctx.lineWidth = 1;
	ctx.strokeRect(40, 40, W - 80, H - 80);

	const corners: Array<[number, number, string]> = [
		[24, 24, GOLD],
		[W - 36, 24, AMETHYST],
		[24, H - 36, AMETHYST],
		[W - 36, H - 36, GOLD],
	];
	for (const [cx, cy, col] of corners) {
		ctx.fillStyle = col;
		ctx.fillRect(cx, cy, 12, 12);
	}

	// 3. Header telemetry & monumental title
	const padX = 76;
	ctx.fillStyle = AMETHYST;
	ctx.font = '600 22px monospace';
	ctx.fillText(
		`${payload.brandTitle.toUpperCase()}  ·  ${payload.lunarLabel.toUpperCase()}`,
		padX,
		98,
	);

	ctx.fillStyle = VELLUM_STRONG;
	ctx.font = 'italic 600 56px Georgia, serif';
	ctx.fillText(payload.spreadTitle, padX, 162);

	let cursorY = 190;
	if (payload.question?.trim()) {
		ctx.fillStyle = VELLUM;
		ctx.font = 'italic 400 28px Georgia, serif';
		const qLines = wrapLines(ctx, `«${payload.question.trim()}»`, W - padX * 2, 2);
		for (const line of qLines) {
			cursorY += 34;
			ctx.fillText(line, padX, cursorY);
		}
		cursorY += 18;
	}

	// Hairline divider
	ctx.fillStyle = GOLD_SOFT;
	ctx.fillRect(padX, cursorY + 8, W - padX * 2, 1);
	cursorY += 44;

	// 4. Drawn Tarot plates showcase
	const images = await Promise.all(payload.cards.map((c) => loadImage(c.imageUrl)));
	const count = Math.max(1, payload.cards.length);
	const availW = W - padX * 2;
	const gap = count >= 5 ? 18 : count === 3 ? 32 : 42;
	const maxCardW = count === 1 ? 268 : count === 2 ? 250 : count === 3 ? 254 : 170;
	const cardW = Math.min(maxCardW, Math.floor((availW - gap * (count - 1)) / count));
	const cardH = Math.round(cardW * (620 / 360));
	const totalRowW = count * cardW + (count - 1) * gap;
	const startX = Math.round((W - totalRowW) / 2);

	for (let i = 0; i < payload.cards.length; i += 1) {
		const item = payload.cards[i];
		const img = images[i];
		const x = startX + i * (cardW + gap);
		const y = cursorY;

		// Frame shadow + border
		ctx.fillStyle = '#07050a';
		ctx.fillRect(x + 5, y + 5, cardW, cardH);

		ctx.fillStyle = OBSIDIAN;
		ctx.fillRect(x, y, cardW, cardH);

		if (img) {
			ctx.save();
			if (item.reversed) {
				ctx.translate(x + cardW / 2, y + cardH / 2);
				ctx.rotate(Math.PI);
				ctx.drawImage(img, -cardW / 2, -cardH / 2, cardW, cardH);
			} else {
				ctx.drawImage(img, x, y, cardW, cardH);
			}
			ctx.restore();
		}

		ctx.strokeStyle = item.reversed ? AMETHYST : GOLD;
		ctx.lineWidth = 2;
		ctx.strokeRect(x, y, cardW, cardH);

		// Labels below card
		ctx.textAlign = 'center';
		const centerX = x + cardW / 2;
		ctx.fillStyle = item.reversed ? AMETHYST : GOLD;
		ctx.font = count >= 5 ? '600 16px monospace' : '600 18px monospace';
		const posText = `[0${i + 1}] ${item.positionLabel}`.toUpperCase();
		ctx.fillText(
			posText.length > 18 && count >= 5 ? `0${i + 1} · ${item.roman}` : posText,
			centerX,
			y + cardH + 28,
		);

		ctx.fillStyle = VELLUM_STRONG;
		ctx.font = count >= 5 ? '600 18px Georgia, serif' : '600 22px Georgia, serif';
		const nameLines = wrapLines(ctx, item.name, cardW + 8, 2);
		nameLines.forEach((nl, nIdx) => {
			ctx.fillText(nl, centerX, y + cardH + 56 + nIdx * 24);
		});

		ctx.fillStyle = MUTED;
		ctx.font = '500 15px monospace';
		ctx.fillText(
			(item.reversed ? payload.reversedTag : payload.uprightTag).toUpperCase(),
			centerX,
			y + cardH + 58 + nameLines.length * 24,
		);
		ctx.textAlign = 'left';
	}

	cursorY += cardH + 130;

	// 5. Aurelius Oracle excerpt panel
	const panelH = Math.max(220, H - cursorY - 108);
	ctx.fillStyle = RAISED;
	ctx.fillRect(padX, cursorY, W - padX * 2, panelH);
	ctx.strokeStyle = GOLD_SOFT;
	ctx.lineWidth = 2;
	ctx.strokeRect(padX, cursorY, W - padX * 2, panelH);

	ctx.fillStyle = GOLD;
	ctx.fillRect(padX + 24, cursorY + 26, 6, 22);
	ctx.font = '600 19px monospace';
	ctx.fillText('AURELIUS · ORACLE READING', padX + 44, cursorY + 44);

	ctx.fillStyle = VELLUM;
	ctx.font = '400 28px Georgia, serif';
	const maxLines = Math.max(3, Math.floor((panelH - 86) / 38));
	const excerptLines = wrapLines(ctx, payload.excerpt, W - padX * 2 - 56, maxLines);
	excerptLines.forEach((line, idx) => {
		ctx.fillText(line, padX + 28, cursorY + 90 + idx * 38);
	});

	// 6. Observatory footer telemetry
	ctx.fillStyle = AMETHYST_DEEP;
	ctx.fillRect(padX, H - 82, W - padX * 2, 1);
	ctx.fillStyle = MUTED;
	ctx.font = '500 17px monospace';
	ctx.fillText(payload.footerNote.toUpperCase(), padX, H - 52);

	ctx.textAlign = 'right';
	ctx.fillStyle = GOLD;
	ctx.fillText('ARCANUM-FATE.VERCEL.APP', W - padX, H - 52);
	ctx.textAlign = 'left';

	return new Promise((resolve) => {
		canvas.toBlob((blob) => {
			if (!blob) {
				resolve(false);
				return;
			}
			const url = URL.createObjectURL(blob);
			const link = document.createElement('a');
			link.href = url;
			link.download = `arcanum-reading-${new Date().toISOString().slice(0, 10)}.png`;
			link.click();
			window.setTimeout(() => URL.revokeObjectURL(url), 1500);
			resolve(true);
		}, 'image/png');
	});
}
