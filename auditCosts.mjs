import {
  globSync,
  readFileSync,
  writeFileSync,
} from 'node:fs';

const MS_PER_SECOND = 1000;
const COSTS = 'audit-costs.json';

// After `gh run download <audit run> --dir <folder>`: node auditCosts.mjs <folder>
const [folder = ''] = process.argv.slice(2);
const reports = globSync(`${folder}/**/mutation.json`);

if (reports.length === 0) {
  throw new Error(`No audit report in "${folder}".`);
}

const costs = JSON.parse(readFileSync(COSTS, 'utf8'));

for (const report of reports) {
  const { files } = JSON.parse(readFileSync(report, 'utf8'));

  for (const [path, { mutants }] of Object.entries(files)) {
    const spent = mutants
      .reduce((total, { duration = 0 }) => {
        return total + duration;
      }, 0);

    costs[path] = Math.round(spent / MS_PER_SECOND);
  }
}

const sorted = Object.entries(costs)
  .sort(([one], [other]) => {
    return one.localeCompare(other);
  });

const text = JSON.stringify(Object.fromEntries(sorted), null, 2);

writeFileSync(COSTS, `${text}\n`);
