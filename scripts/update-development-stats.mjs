import { readFile, writeFile } from 'node:fs/promises';
import { fetchGitHubProgress } from '../src/utils/github-progress-source.mjs';
import { fetchFeaturebaseProgress } from '../src/utils/featurebase-progress.mjs';

const output = new URL('../src/data/development-stats.json', import.meta.url);
try {
  const snapshot = await fetchGitHubProgress();
  await writeFile(output, `${JSON.stringify(snapshot, null, 2)}\n`);
  console.log(
    `Development progress: ${snapshot.releases} releases, ${snapshot.completedIssues} completed issues; checked ${snapshot.checkedAt}`
  );
} catch (error) {
  // Keep a visibly dated snapshot if GitHub is unavailable or rate-limited.
  const snapshot = JSON.parse(await readFile(output, 'utf8'));
  console.warn(
    `Could not refresh development progress (${error.message}); retaining snapshot from ${snapshot.checkedAt}.`
  );
}

const roadmapOutput = new URL('../src/data/featurebase-stats.json', import.meta.url);
try {
  const roadmap = await fetchFeaturebaseProgress();
  await writeFile(roadmapOutput, `${JSON.stringify(roadmap, null, 2)}\n`);
  console.log(`Featurebase: ${roadmap.completed} completed, ${roadmap.inProgress} in progress.`);
} catch {
  const roadmap = JSON.parse(await readFile(roadmapOutput, 'utf8'));
  console.warn(`Featurebase unavailable; retaining public snapshot from ${roadmap.checkedAt}.`);
}
