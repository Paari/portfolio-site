import type { APIRoute } from 'astro';
import { content } from '../site-content';

const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');

export const GET: APIRoute = () => new Response(JSON.stringify({
    id: base,
    name: content.meta.title,
    short_name: content.brand.name,
    start_url: base,
    scope: base,
    display: 'browser',
    theme_color: '#f2f2f0',
    background_color: '#f2f2f0',
    icons: [192, 512].map(size => ({
        src: `${base}android-chrome-${size}x${size}.png`,
        sizes: `${size}x${size}`,
        type: 'image/png',
        purpose: 'any',
    })),
}), { headers: { 'Content-Type': 'application/manifest+json' } });
