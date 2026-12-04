import { existsSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';

// Employer case-study visuals awaiting publication clearance live in the git-ignored .local/work
// folder. Only the development server reads them; production builds never see these files.
export interface LocalComposition {
    width: number;
    height: number;
    items: { image: string; x: number; y: number; w: number; h: number; depth: number; shadow: boolean; radius: number }[];
}

let cache: { modified: number; data: Record<string, LocalComposition> } | undefined;

export function localComposition(key: string): LocalComposition | undefined {
    if (!import.meta.env.DEV) return undefined;
    const file = join(process.cwd(), '.local', 'work', 'compositions.json');
    // Re-read when the manifest changes, so new local visuals appear without restarting the server.
    const modified = existsSync(file) ? statSync(file).mtimeMs : 0;
    if (cache?.modified !== modified) {
        cache = { modified, data: modified ? JSON.parse(readFileSync(file, 'utf8')) as Record<string, LocalComposition> : {} };
    }
    return cache.data[key];
}
