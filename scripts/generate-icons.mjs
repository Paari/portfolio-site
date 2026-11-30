import { readFile, writeFile } from 'node:fs/promises';
import pngToIco from 'png-to-ico';
import sharp from 'sharp';

const publicDirectory = new URL('../public/', import.meta.url);
const source = await readFile(new URL('favicon-arrow.svg', publicDirectory));
const background = '#f2f2f0';
const sizes = [16, 32, 48];
const favicons = await Promise.all(sizes.map(size =>
    sharp(source).resize(size, size, { kernel: 'nearest' }).png().toBuffer()));

await Promise.all(sizes.slice(0, 2).map((size, index) =>
    writeFile(new URL(`favicon-${size}x${size}.png`, publicDirectory), favicons[index])));
await writeFile(new URL('favicon.ico', publicDirectory), await pngToIco(favicons));

for (const [filename, size] of [
    ['apple-touch-icon.png', 180],
    ['android-chrome-192x192.png', 192],
    ['android-chrome-512x512.png', 512],
]) {
    const artworkSize = Math.floor(size * 0.8 / 16) * 16;
    const padding = (size - artworkSize) / 2;
    const image = await sharp(source)
        .resize(artworkSize, artworkSize, { kernel: 'nearest' })
        .flatten({ background })
        .extend({ top: padding, bottom: padding, left: padding, right: padding, background })
        .png()
        .toBuffer();
    await writeFile(new URL(filename, publicDirectory), image);
}

console.log('Generated ICO, PNG favicons, and Apple/Android home-screen icons.');
