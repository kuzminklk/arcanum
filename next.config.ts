import createNextIntlPlugin from 'next-intl/plugin';
import type {NextConfig} from 'next';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const nextConfig: NextConfig = {
	reactStrictMode: true,
	poweredByHeader: false,
	typedRoutes: false,
	async headers() {
		return [
			{
				source: '/(.*)',
				headers: [
					{key: 'X-Content-Type-Options', value: 'nosniff'},
					{key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin'},
					{
						key: 'Content-Security-Policy',
						value: "frame-ancestors 'self' https://web.telegram.org https://*.telegram.org;",
					},
					{
						key: 'Permissions-Policy',
						value: 'camera=(), microphone=(), geolocation=(), browsing-topics=()',
					},
				],
			},
			{
				source: '/cards/(.*)',
				headers: [
					{
						key: 'Cache-Control',
						value: 'public, max-age=31536000, immutable',
					},
				],
			},
			{
				source: '/brand/(.*)',
				headers: [
					{
						key: 'Cache-Control',
						value: 'public, max-age=604800, stale-while-revalidate=86400',
					},
				],
			},
			{
				source: '/og/(.*)',
				headers: [
					{
						key: 'Cache-Control',
						value: 'public, max-age=604800, stale-while-revalidate=86400',
					},
				],
			},
			{
				source: '/audio/(.*)',
				headers: [
					{
						key: 'Cache-Control',
						value: 'public, max-age=31536000, immutable',
					},
				],
			},
		];
	},
};

export default withNextIntl(nextConfig);
