import sharp from 'sharp';
import { fileURLToPath } from 'node:url';

const root = new URL('../', import.meta.url);
const fontfile = fileURLToPath(
  new URL('node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2', root)
);
const layers = [];
async function text(value, x, y, size, weight = 'Regular', colour = '#edf2ff') {
  const input = await sharp({
    text: {
      text: `<span foreground="${colour}">${value}</span>`,
      font: `Geist ${weight} ${size}`,
      fontfile,
      rgba: true,
    },
  })
    .png()
    .toBuffer();
  layers.push({ input, left: x, top: y });
}

const background = Buffer.from(
  '<svg width="1200" height="630"><rect width="1200" height="630" fill="#080d24"/><rect x="618" y="180" width="550" height="282" rx="20" fill="#172340"/><path d="M56 487H560" stroke="#334362"/></svg>'
);
layers.push({
  input: await sharp(fileURLToPath(new URL('public/appIcon1024px.png', root)))
    .resize(76, 76)
    .png()
    .toBuffer(),
  left: 48,
  top: 40,
});
await text('Dockside', 138, 52, 32, 'SemiBold');
await text('Powerful &amp;', 56, 154, 48, 'SemiBold');
await text('Customisable', 56, 214, 48, 'SemiBold');
await text('Shelf App for Mac', 56, 279, 34, 'Medium');
await text('Files, folders, links, apps and text.', 56, 355, 21, 'Regular', '#bdc9e3');
await text('Screenshots, downloads and drop zones.', 56, 390, 21, 'Regular', '#bdc9e3');
await text('Apple-notarised · macOS 13+', 56, 516, 19, 'Regular', '#bdc9e3');
await text('14-day trial · $5.99 lifetime', 56, 553, 23, 'Medium');
const capture = await sharp(fileURLToPath(new URL('public/recordings/dockside-fast-workflow-poster.jpg', root)))
  .resize(540, 271)
  .composite([
    {
      input: Buffer.from('<svg width="540" height="271"><rect width="540" height="271" rx="16" fill="white"/></svg>'),
      blend: 'dest-in',
    },
  ])
  .png()
  .toBuffer();
layers.push({ input: capture, left: 618, top: 180 });
await text('A native file shelf beside your Dock.', 624, 478, 20, 'Regular', '#bdc9e3');
await sharp(background)
  .composite(layers)
  .png()
  .toFile(fileURLToPath(new URL('src/assets/images/dockside-social.png', root)));
console.log('Created 1200 × 630 Dockside social preview.');
