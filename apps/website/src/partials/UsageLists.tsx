import type { Usage } from '../usage.ts';

interface UsageListsProps {
  readonly usage: Usage;
}

const itemsOf = (lines: readonly string[]) => {
  return lines
    .map((line) => {
      return <li key={line}>{line}</li>;
    });
};

export const UsageLists = ({ usage }: UsageListsProps) => {
  return (
    <div className="usage">
      <section>
        <h3>Use it when</h3>
        <ul>{itemsOf(usage.use)}</ul>
      </section>
      <section>
        <h3>Use something else</h3>
        <ul>{itemsOf(usage.avoid)}</ul>
      </section>
    </div>
  );
};
