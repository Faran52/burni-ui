import type { Shape } from '../generated/reference.ts';

interface ApiTableProps {
  readonly shape: Shape;
}

export const ApiTable = ({ shape }: ApiTableProps) => {
  return (
    <section className="api" id={`api-${shape.name}`}>
      <h3>{shape.name}</h3>
      <table aria-label={`${shape.name} properties`}>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Type</th>
            <th scope="col">Default</th>
            <th scope="col">What it does</th>
          </tr>
        </thead>
        <tbody>
          {shape.fields
            .map((field) => {
              return (
                <tr key={field.name}>
                  <th scope="row">
                    <code>{field.name}</code>
                    {field.required && <span className="api-required">required</span>}
                  </th>
                  <td data-label="Type"><code>{field.type}</code></td>
                  <td data-label="Default">{field.initial === null ? '–' : <code>{field.initial}</code>}</td>
                  <td>{field.about}</td>
                </tr>
              );
            })}
        </tbody>
      </table>
    </section>
  );
};
