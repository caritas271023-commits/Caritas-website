// Smaller WebP copies of our photos, made while the website is built. The page then downloads the size that fits the screen.
// It also covers photos uploaded later with the page editor: they get their small copies on the next deploy.
import { readdir, readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';
import sharp from 'sharp';

const WIDTHS = [320, 480, 640, 960, 1400];
const DIRS = ['images', 'images/edited', 'renders']; // not the long film sequences in renders/*/
const ID = 'virtual:photo-sizes';

export function photoSizes() {
  let root = process.cwd();
  let build = false;
  let made;

  const run = async () => {
    const list = {};
    const files = [];
    for (const dir of DIRS) {
      const names = await readdir(path.join(root, 'public', dir)).catch(() => []);
      for (const name of names.filter((n) => /\.(jpe?g|png|webp)$/i.test(n)).sort()) {
        const buf = await readFile(path.join(root, 'public', dir, name));
        const meta = await sharp(buf).metadata();
        const turned = (meta.orientation ?? 1) > 4;
        const [w, h] = turned ? [meta.height, meta.width] : [meta.width, meta.height];
        const sizes = [];
        if (build) {
          const hash = createHash('sha256').update(buf).digest('hex').slice(0, 8);
          const modern = /\.webp$/i.test(name);
          for (const width of new Set([...WIDTHS.filter((x) => x < w), Math.min(w, WIDTHS.at(-1))])) {
            const small = width === w && modern ? buf : await sharp(buf).rotate().resize({ width }).webp({ quality: 76, effort: 5, smartSubsample: true }).toBuffer();
            const fileName = `assets/photos/${path.parse(name).name}-${width}-${hash}.webp`;
            files.push({ fileName, source: small });
            sizes.push([`/${fileName}`, width]);
          }
        }
        list[`/${dir}/${name}`] = { w, h, set: sizes.map(([u, x]) => `${u} ${x}w`).join(', ') };
      }
    }
    return { list, files };
  };

  return {
    name: 'caritas-photo-sizes',
    configResolved(c) {
      root = c.root;
      build = c.command === 'build';
    },
    resolveId: (id) => (id === ID ? `\0${ID}` : null),
    async load(id) {
      if (id !== `\0${ID}`) return null;
      made ??= run();
      return `export default ${JSON.stringify((await made).list)}`;
    },
    async generateBundle() {
      made ??= run();
      for (const f of (await made).files) this.emitFile({ type: 'asset', ...f });
    },
  };
}
