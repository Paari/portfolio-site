import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

// Employer case-study visuals awaiting publication clearance live in the git-ignored .local/work
// folder. Only the development server reads them; production builds never see these files.
export interface LocalComposition {
    width: number;
    height: number;
    items: { image: string; x: number; y: number; w: number; h: number; depth: number; shadow: boolean; radius: number }[];
}

let cache: Record<string, LocalComposition> | undefined;

export function localComposition(key: string): LocalComposition | undefined {
    if (!import.meta.env.DEV) return undefined;
    if (!cache) {
        const file = join(process.cwd(), '.local', 'work', 'compositions.json');
        cache = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) as Record<string, LocalComposition> : {};
    }
    return cache[key];
}
