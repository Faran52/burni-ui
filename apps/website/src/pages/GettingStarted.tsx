import { CodeBlock, CodeLine } from '@burni-ui/react';

import { linkTo } from '../utils/routeUtils.ts';

const SETUP = `import '@burni-ui/tokens/tokens.css';
import '@burni-ui/design/styles.css';

import { Button, Material, ToastProvider } from '@burni-ui/react';

export const App = () => {
  return (
    <Material>
      <ToastProvider>
        <Button variant="primary">Save changes</Button>
      </ToastProvider>
    </Material>
  );
};`;

const PAGE = `:root {
  color-scheme: dark;
}

body {
  font-family: var(--font-sans);
  color: var(--foreground-2);
  background: var(--background);
}`;

const FIELD = `const [email, setEmail] = useState('');
const error = email.includes('@') ? undefined : 'Enter an email address.';

<Input label="Email" value={email} onInput={setEmail} error={error} />`;

export const GettingStarted = () => {
  return (
    <>
      <p className="lead">Install three packages, load two stylesheets and wrap the app once.</p>

      <h2>Install</h2>
      <p>burni-ui needs React 19 or later. It is not on npm yet: this will work from the first release.</p>
      <CodeLine text="npm install @burni-ui/react @burni-ui/design @burni-ui/tokens" />

      <h2>Set up the app</h2>
      <p>
        Load the stylesheets once, tokens first.
        {' '}
        <a href={linkTo('components', 'material')}>Material</a>
        {' '}
        chooses how everything inside it is drawn, and
        {' '}
        <a href={linkTo('components', 'toast')}>toasts</a>
        {' '}
        need one ToastProvider. Nothing else needs a provider.
      </p>
      <CodeBlock code={SETUP} language="tsx" />

      <h2>Style the page</h2>
      <p>
        The kit styles its own components and leaves your page alone. Give the body the kit’s colours and font so
        both match. There is one theme for now, a dark one.
      </p>
      <CodeBlock code={PAGE} language="css" />

      <h2>Use a field</h2>
      <p>
        Every field takes a label, a hint and an error. Passing an error is what makes the field invalid, and a
        screen reader hears it.
      </p>
      <CodeBlock code={FIELD} language="tsx" />

      <h2>Next</h2>
      <p>
        <a href={linkTo('guides', 'theming')}>Change the colours</a>
        {' '}
        or
        {' '}
        <a href={linkTo('components', 'button')}>browse the components</a>
        .
      </p>
    </>
  );
};
