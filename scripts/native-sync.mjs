// One bundled build for both stores. Do not point native apps at a live Web URL.
import { spawnSync } from 'node:child_process';
import { readFile, writeFile } from 'node:fs/promises';
const pkg = JSON.parse(await readFile(new URL('../package.json', import.meta.url), 'utf8'));
if (!/^\d+\.\d+\.\d+$/.test(pkg.version)) throw Error('Invalid release version');
const config = JSON.parse(await readFile('capacitor.config.json', 'utf8'));
if (config.server?.url || config.server?.cleartext || config.server?.allowNavigation?.length) throw Error('Native apps must bundle local assets');
for (const [file, pattern, replacement] of [
  ['ios/App/App.xcodeproj/project.pbxproj', /MARKETING_VERSION = [\d.]+;/g, 'MARKETING_VERSION = ' + pkg.version + ';'],
  ['android/app/build.gradle', /versionName "[\d.]+"/, 'versionName "' + pkg.version + '"']
]) {
  const text = await readFile(file, 'utf8');
  if (!text.match(pattern)) throw Error('Missing native version in ' + file);
  await writeFile(file, text.replace(pattern, replacement));
}
for (const [cmd,args] of [[process.execPath,['build.mjs']],[process.execPath,['node_modules/@capacitor/cli/bin/capacitor','sync']]]) {
  const result = spawnSync(cmd, args, { stdio: 'inherit' });
  if (result.error || result.status !== 0) process.exit(result.status || 1);
}
