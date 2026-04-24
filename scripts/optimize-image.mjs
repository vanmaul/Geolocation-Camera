import fs from 'node:fs/promises';
import path from 'node:path';
import sharp from 'sharp';

async function run() {
  const [, , inputArg, outputArg] = process.argv;

  if (!inputArg || !outputArg) {
    console.error('Usage: npm run optimize:image -- <input-path> <output-path>');
    process.exit(1);
  }

  const inputPath = path.resolve(inputArg);
  const outputPath = path.resolve(outputArg);

  await fs.mkdir(path.dirname(outputPath), { recursive: true });

  await sharp(inputPath)
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .jpeg({ quality: 78, mozjpeg: true })
    .toFile(outputPath);

  console.log(`Optimized image saved to: ${outputPath}`);
}

run().catch((error) => {
  console.error('Image optimization failed:', error);
  process.exit(1);
});
