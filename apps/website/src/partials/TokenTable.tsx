import type { CSSProperties } from 'react';

interface TokenTableProps {
  readonly title: string;
  readonly tokens: Readonly<Record<string, string>>;
  readonly swatch?: boolean | undefined;
}

const paint = (name: string): CSSProperties => {
  const colour = { background: `var(--${name})` };

  return colour;
};

export const TokenTable = ({
  title,
  tokens,
  swatch = false,
}: TokenTableProps) => {
  return (
    <section className="api">
      <h3>{title}</h3>
      <table aria-label={title}>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Value</th>
          </tr>
        </thead>
        <tbody>
          {Object.entries(tokens)
            .map(([name, value]) => {
              return (
                <tr key={name}>
                  <th scope="row">
                    {swatch && <span className="swatch" style={paint(name)} />}
                    <code>{`--${name}`}</code>
                  </th>
                  <td><code>{value}</code></td>
                </tr>
              );
            })}
        </tbody>
      </table>
    </section>
  );
};
