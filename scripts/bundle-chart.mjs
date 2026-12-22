import { createHash } from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outputIndex = process.argv.indexOf('--output-dir');
if (outputIndex < 0 || !process.argv[outputIndex + 1]) {
  throw new Error('Pass an explicit --output-dir; source files are never overwritten.');
}
const output = path.resolve(process.argv[outputIndex + 1]);
await fs.mkdir(output, { recursive: true });
const fromRoot = path.relative(await fs.realpath(root), await fs.realpath(output));
if (!fromRoot.startsWith('..') && !path.isAbsolute(fromRoot)) {
  throw new Error('The output directory must be outside the source root');
}
const start = '/* BEGIN LOCAL CHART.JS */';
const end = '/* END LOCAL CHART.JS */';
const provenance = JSON.parse(await fs.readFile(path.join(root, 'vendor/Chart.js-PROVENANCE.json'), 'utf8'));
const vendorBytes = await fs.readFile(path.join(root, provenance.vendor_file));
if (createHash('sha256').update(vendorBytes).digest('hex') !== provenance.vendor_sha256) {
  throw new Error(`${provenance.vendor_file} differs from its provenance; run scripts/build-chart-vendor.mjs`);
}
const vendor = vendorBytes.toString('utf8').trim();
const license = await fs.readFile(path.join(root, provenance.license_file), 'utf8');
const colorNotice = (await fs.readFile(path.join(root, provenance.includes.license_file), 'utf8')).match(/^Copyright.*$/m)[0];
let source = await fs.readFile(path.join(root, 'ha-automation-analyzer.js'), 'utf8');
if (source.includes(start)) {
  const first = source.indexOf(start);
  const last = source.indexOf(end, first);
  if (last < 0) throw new Error('Incomplete existing bundle');
  source = source.slice(0, first) + source.slice(last + end.length).replace(/^\n+/, '');
}
// The build is an IIFE with one local name, so it never touches window.Chart.
const bundle = `${start}\n/*\n${license}\nIncludes @kurkle/color ${provenance.includes.version} under the same license: ${colorNotice}\n*/\nconst AAChart = (() => {\n${vendor}\nreturn AAChartLibrary.default;\n})();\n${end}\n`;
const anchor = "'use strict';\n\n";
if (source.split(anchor).length !== 2) throw new Error('Missing component closure anchor');
source = source.replace(anchor, () => anchor + bundle); // a function: "$" in the bundle is literal
const targets = ['ha-automation-analyzer.js', 'custom_components/ha_automation_analyzer/www/ha-automation-analyzer.js'];
for (const target of targets) {
  await fs.mkdir(path.dirname(path.join(output, target)), { recursive: true });
  await fs.writeFile(path.join(output, target), source);
}
console.log(JSON.stringify({ version: provenance.version, output, bytes: Buffer.byteLength(source), targets }));
