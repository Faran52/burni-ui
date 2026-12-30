import type { Shape } from '../generated/reference.ts';

interface ApiTableProps {
  readonly place: string;
  readonly shape: Shape;
}

// The comments these come from mark a name with backticks, so every second piece is one.
const proseOf = (about: string) => {
  return about
    .split('`')
    .map((piece, index) => {
      return index % 2 === 1 ? <code key={`${String(index)}-${piece}`}>{piece}</code> : piece;
    });
};

export const ApiTable = ({ place, shape }: ApiTableProps) => {
  return (
    <section className="api">
      <h3 id={place}>{shape.name}</h3>
      <table aria-label={`${shape.name} properties`}>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">What it takes</th>
            <th scope="col">Default</th>
          </tr>
        </thead>
        <tbody>
          {shape.fields
            .map((field) => {
              return (
                <tr key={field.name}>
                  <th scope="row">
                    <code>{field.name}</code>
                    {field.required && <span className="api-required">Required</span>}
                  </th>
                  <td>
                    <code>{field.type}</code>
                    {field.about !== '' && <p>{proseOf(field.about)}</p>}
                  </td>
                  <td className="api-default">{field.initial !== null && <code>{field.initial}</code>}</td>
                </tr>
              );
            })}
        </tbody>
      </table>
    </section>
  );
};
