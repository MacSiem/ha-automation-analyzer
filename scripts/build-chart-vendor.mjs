// Rebuilds vendor/chart.trimmed.min.js from the official chart.js npm package.
//   node scripts/build-chart-vendor.mjs --node-modules <dir>           compare only
//   node scripts/build-chart-vendor.mjs --node-modules <dir> --write   update vendor/
// <dir> holds chart.js, @kurkle/color and esbuild in the versions pinned in
// vendor/Chart.js-PROVENANCE.json. Nothing is downloaded.
import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const index = process.argv.indexOf('--node-modules');
if (index < 0 || !process.argv[index + 1]) throw new Error('Pass --node-modules <dir>');
const modules = path.resolve(process.argv[index + 1]);
const provenanceFile = path.join(root, 'vendor/Chart.js-PROVENANCE.json');
const provenance = JSON.parse(await fs.readFile(provenanceFile, 'utf8'));
const sha256 = value => createHash('sha256').update(value).digest('hex');

for (const [name, version] of Object.entries(provenance.build.packages)) {
  const found = JSON.parse(await fs.readFile(path.join(modules, name, 'package.json'), 'utf8')).version;
  if (found !== version) throw new Error(`${name} ${version} expected, found ${found}`);
}
for (const [file, digest] of Object.entries(provenance.build.inputs_sha256)) {
  if (sha256(await fs.readFile(path.join(modules, file))) !== digest) throw new Error(`Unexpected input ${file}`);
}

// Tree shaking keeps these scales because their classes have static fields,
// although nothing registers or uses them. Each is removed as a whole class.
const dropUnusedScales = {
  name: 'drop-unused-scales',
  setup(build) {
    build.onLoad({ filter: /[\\/]chart\.js[\\/]dist[\\/]chart\.js$/ }, async ({ path: file }) => {
      let contents = await fs.readFile(file, 'utf8');
      const cut = (pattern, replacement, what) => {
        if (contents.match(new RegExp(pattern.source, pattern.flags + 'g'))?.length !== 1) throw new Error(`Cannot remove ${what}`);
        contents = contents.replace(pattern, replacement);
      };
      for (const name of provenance.build.removed_classes) {
        cut(new RegExp(`^class ${name} extends \\w+ \\{\\n[\\s\\S]*?^\\}\\n`, 'm'), '', `class ${name}`);
        cut(new RegExp(`^ *${name}: ${name},?\\n`, 'm'), '', `${name} in the scale list`);
        cut(new RegExp(`^(export \\{.*?)\\b${name}, `, 'm'), '$1', `export of ${name}`);
      }
      return { contents, loader: 'js' };
    });
  },
};

const { build } = createRequire(path.join(modules, 'index.js'))('esbuild');
const result = await build({
  absWorkingDir: root,
  entryPoints: ['vendor/chart.trimmed.entry.mjs'],
  bundle: true,
  format: 'iife',
  globalName: 'AAChartLibrary',
  legalComments: 'inline',
  minify: true,
  nodePaths: [modules],
  plugins: [dropUnusedScales],
  target: 'es2022',
  write: false,
});
const output = Buffer.from(result.outputFiles[0].contents);
const digest = sha256(output);
if (process.argv.includes('--write')) {
  provenance.vendor_sha256 = digest;
  await fs.writeFile(path.join(root, provenance.vendor_file), output);
  await fs.writeFile(provenanceFile, `${JSON.stringify(provenance, null, 2)}\n`);
} else if (digest !== provenance.vendor_sha256 || !output.equals(await fs.readFile(path.join(root, provenance.vendor_file)))) {
  throw new Error(`The build differs from ${provenance.vendor_file}`);
}
console.log(JSON.stringify({ file: provenance.vendor_file, bytes: output.length, sha256: digest }));
