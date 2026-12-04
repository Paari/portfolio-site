import { createReadStream, existsSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { pipeline } from 'node:stream';

// Only these local review files are served, and only by the development server.
export function reviewMedia() {
    const root = new URL('../.local/review/', import.meta.url);
    const workRoot = new URL('../.local/work/', import.meta.url);
    const names = new Set(['spatial-desktop.mp4', 'spatial-desktop.jpg', 'ai-prototyping.mp4', 'ai-prototyping.jpg', 'ai-workflow.mp4', 'ai-workflow.jpg']);
    return {
        name: 'local-review-media',
        apply: 'serve',
        configureServer(server) {
            const base = server.config.base.replace(/\/?$/, '/');
            server.middlewares.use((request, response, next) => {
                const path = request.url?.split('?')[0];
                const localWork = `${base}local-work/`;
                if (path?.startsWith(localWork)) {
                    // Employer case-study images awaiting clearance: .webp files under .local/work only.
                    const name = path.slice(localWork.length);
                    const file = /^[a-z0-9-]+\/[a-z0-9-]+\.webp$/.test(name) ? fileURLToPath(new URL(name, workRoot)) : '';
                    if (!file || !existsSync(file)) {
                        response.writeHead(404).end('Unknown local work image.');
                        return;
                    }
                    response.writeHead(200, { 'Content-Type': 'image/webp', 'Cache-Control': 'no-store' });
                    pipeline(createReadStream(file), response, () => undefined);
                    return;
                }
                if (!path?.startsWith(`${base}review-media/`)) return next();
                const name = path.slice(`${base}review-media/`.length);
                if (!names.has(name)) {
                    response.writeHead(404).end('Unknown review recording.');
                    return;
                }
                if (request.method !== 'GET' && request.method !== 'HEAD') {
                    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
                    return;
                }
                const file = fileURLToPath(new URL(name, root));
                if (!existsSync(file)) {
                    response.writeHead(404).end('Local review media is not prepared. See docs/VERSION-2-PLAN.md.');
                    return;
                }
                const size = statSync(file).size;
                const range = request.headers.range;
                let start = 0;
                let end = size - 1;
                if (range) {
                    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
                    if (match && (match[1] || match[2])) {
                        start = match[1] ? Number(match[1]) : Math.max(0, size - Number(match[2]));
                        end = match[1] && match[2] ? Math.min(Number(match[2]), size - 1) : size - 1;
                    }
                    if (!match || (!match[1] && !match[2]) || start > end || start >= size) {
                        response.writeHead(416, { 'Content-Range': `bytes */${size}` }).end();
                        return;
                    }
                }
                response.writeHead(range ? 206 : 200, {
                    'Content-Type': name.endsWith('.mp4') ? 'video/mp4' : 'image/jpeg',
                    'Content-Length': end - start + 1,
                    'Accept-Ranges': 'bytes',
                    'Cache-Control': 'no-store',
                    ...(range ? { 'Content-Range': `bytes ${start}-${end}/${size}` } : {}),
                });
                if (request.method === 'HEAD') return response.end();
                pipeline(createReadStream(file, { start, end }), response, error => {
                    if (error && !request.destroyed) server.config.logger.error(`Review media stream failed: ${error.message}`);
                });
            });
        },
    };
}
