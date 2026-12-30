'use client';

import {useEffect, useState} from 'react';

export function useTypewriter(fullText: string, speedMs = 14) {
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
