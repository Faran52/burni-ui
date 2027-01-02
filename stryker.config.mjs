import {
  existsSync,
  globSync,
  readFileSync,
  statSync,
} from 'node:fs';

const shard = process.env.STRYKER_SHARD ?? '1/1';
const [index = 0, total = 0] = shard
  .split('/')
  .map(Number);

if (!(index >= 1 && index <= total)) {
  throw new Error(`STRYKER_SHARD "${shard}" is not a shard such as 2/8.`);
}

const asked = process.env.AUDIT_FILES
  ?.split(/\s+/u)
  .filter(Boolean) ?? [];

// Seconds of testing each file took, written by auditCosts.mjs from the last full audit.
const costs = JSON.parse(readFileSync('audit-costs.json', 'utf8'));

const paths = globSync(asked.length > 0 ? asked : 'packages/*/src/**/*.{ts,tsx}', {
  exclude: [
    '**/*.test.*',
    '**/*.stylex.ts',
    '**/index.ts',
    '**/styles.ts',
    '**/react.d.ts',
    '**/*.d.ts',
  ],
})
  .map((path) => {
    return path.replaceAll('\\', '/');
  });

const timed = Object.keys(costs)
  .filter((path) => {
    return existsSync(path);
  });

const timedSeconds = timed
  .reduce((total, path) => {
    return total + costs[path];
  }, 0);

const timedBytes = timed
  .reduce((total, path) => {
    return total + statSync(path).size;
  }, 0);

const costed = paths
  .map((path) => {
    // A file that no audit has timed yet goes by its size.
    const guess = statSync(path).size * timedSeconds / timedBytes;
    const file = {
      path,
      cost: costs[path] ?? guess,
    };

    return file;
  })
  .sort((one, other) => {
    return other.cost - one.cost || one.path.localeCompare(other.path);
  });

if (costed.length === 0) {
  throw new Error(`No file to audit matches "${asked.join(' ')}".`);
}

const shards = Array.from({ length: total }, () => {
  const empty = {
    cost: 0,
    paths: [],
  };

  return empty;
});

// The slowest file left goes to the lightest shard, which keeps their run times close.
for (const { path, cost } of costed) {
  const lightest = shards
    .reduce((light, candidate) => {
      return candidate.cost < light.cost ? candidate : light;
    });

  lightest.cost += cost;
  lightest.paths.push(path);
}

const config = {
  packageManager: 'pnpm',
  testRunner: 'vitest',
  // pnpm's strict layout keeps the runner out of Stryker's own node_modules, so scanning misses it.
  plugins: ['@stryker-mutator/vitest-runner', './strykerStylex.mjs'],
  ignorers: ['stylex'],
  vitest: { configFile: 'vitest.audit.config.ts' },
  reporters: [
    'json',
    'clear-text',
    'progress',
  ],
  coverageAnalysis: 'perTest',
  ignorePatterns: [
    'apps',
    'dist',
    'storybook-static',
    'coverage',
    '.vitest',
    '.claude',
  ],
  mutate: shards[index - 1].paths,
  timeoutMS: 60_000,
};

export default config;
