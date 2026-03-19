const fs = require('fs');
const path = require('path');
const sharp = require('sharp');
const { execFileSync } = require('child_process');

const inputDir = path.join(__dirname, 'input');
const outputDir = path.join(__dirname, 'output');
const compressedDir = path.join(__dirname, 'compressed');

const allowedExt = ['.jpg', '.jpeg', '.png', '.webp', '.tif', '.tiff'];
const npxCmd = process.platform === 'win32' ? 'npx.cmd' : 'npx';

function ensureDir(dirPath) {
  if (!fs.existsSync(dirPath)) {
    fs.mkdirSync(dirPath, { recursive: true });
  }
}

function naturalSort(a, b) {
  return a.localeCompare(b, undefined, {
    numeric: true,
    sensitivity: 'base'
  });
}

function compressWithSquoosh(sourceFilePath, compressedSubDir) {
  ensureDir(compressedSubDir);

  execFileSync(
    npxCmd,
    [
      '@squoosh/cli',
      '--mozjpeg',
      '{"quality":75}',
      '-d',
      compressedSubDir,
      sourceFilePath
    ],
    { stdio: 'inherit' }
  );

  execFileSync(
    npxCmd,
    [
      '@squoosh/cli',
      '--webp',
      '{"quality":75}',
      '-d',
      compressedSubDir,
      sourceFilePath
    ],
    { stdio: 'inherit' }
  );
}

async function processFolder(folderPath, relativePath = '') {
  const entries = fs
    .readdirSync(folderPath, { withFileTypes: true })
    .sort((a, b) => naturalSort(a.name, b.name));

  let imageIndex = 1;

  for (const entry of entries) {
    const fullPath = path.join(folderPath, entry.name);

    if (entry.isDirectory()) {
      await processFolder(fullPath, path.join(relativePath, entry.name));
      continue;
    }

    const ext = path.extname(entry.name).toLowerCase();
    if (!allowedExt.includes(ext)) continue;

    const baseName = String(imageIndex);

    const outputSubDir = path.join(outputDir, relativePath);
    const compressedSubDir = path.join(compressedDir, relativePath);

    ensureDir(outputSubDir);
    ensureDir(compressedSubDir);

    const tasks = [
      { suffix: '', height: 900 },
      { suffix: '-2x', height: 1800 },
      { suffix: '-mob', height: 315 },
      { suffix: '-mob-2x', height: 630 },
    ];

    try {
      console.log(`\n[FILE] ${relativePath}\\${entry.name} -> ${baseName}`);

      for (const task of tasks) {
        const outputFilePath = path.join(
          outputSubDir,
          `${baseName}${task.suffix}.jpg`
        );

        await sharp(fullPath)
          .resize({
            height: task.height,
            withoutEnlargement: true
          })
          .jpeg({
            quality: 90,
            mozjpeg: true
          })
          .toFile(outputFilePath);

        console.log(`[OK] Resized: ${outputFilePath}`);

        compressWithSquoosh(outputFilePath, compressedSubDir);

        console.log(`[OK] Compressed JPG + WebP: ${outputFilePath}`);
      }

      imageIndex++;
    } catch (err) {
      console.error(`\n[ERROR] Folder: ${relativePath}`);
      console.error(`[ERROR] File: ${entry.name}`);
      console.error(err.message || err);
    }
  }
}

async function start() {
  ensureDir(outputDir);
  ensureDir(compressedDir);

  const entries = fs
    .readdirSync(inputDir, { withFileTypes: true })
    .sort((a, b) => naturalSort(a.name, b.name));

  for (const entry of entries) {
    const fullPath = path.join(inputDir, entry.name);

    if (!entry.isDirectory()) continue;

    try {
      console.log(`\n=== Processing folder: ${entry.name} ===`);
      await processFolder(fullPath, entry.name);
    } catch (err) {
      console.error(`\n[ERROR] Top folder failed: ${entry.name}`);
      console.error(err.message || err);
    }
  }

  console.log('\nDone.');
}

start().catch(err => {
  console.error('\n[FATAL ERROR]');
  console.error(err.message || err);
  process.exit(1);
});