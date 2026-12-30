import { CodeBlock, CodeLine } from '@burni-ui/react';

import { GuideHeading } from '../partials/GuideHeading.tsx';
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

<Input label="Email" value={email} onValueChange={setEmail} error={error} />`;

export const GettingStarted = () => {
  return (
    <>
      <GuideHeading guide="getting-started" title="Install" />
      <p>burni-ui needs React 19 or later. It is not on npm yet: this will work from the first release.</p>
      <CodeLine text="npm install @burni-ui/react @burni-ui/design @burni-ui/tokens" />

      <GuideHeading guide="getting-started" title="Set up the app" />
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

      <GuideHeading guide="getting-started" title="Style the page" />
      <p>
        The kit styles its own components and leaves your page alone. Give the body the kit’s colours and font so
        both match. For the light theme, see
        {' '}
        <a href={linkTo('guides', 'theming', 'light-or-dark')}>Light or dark</a>
        .
      </p>
      <CodeBlock code={PAGE} language="css" />

      <GuideHeading guide="getting-started" title="Use a field" />
      <p>
        Every field takes a label, a hint and an error. Passing an error is what makes the field invalid, and a
        screen reader hears it.
        {' '}
        <a href={linkTo('guides', 'forms')}>Forms</a>
        {' '}
        has the rest.
      </p>
      <CodeBlock code={FIELD} language="tsx" />

      <GuideHeading guide="getting-started" title="Server rendering" />
      <p>
        Every component renders on the server and is taken over as it stands. The package is marked as client code,
        so with server components, as in the Next.js App Router, import it from any file.
      </p>

      <GuideHeading guide="getting-started" title="Next" />
      <p>
        <a href={linkTo('guides', 'theming')}>Change the colours</a>
        {' '}
        or
        {' '}
        <a href={linkTo('components')}>browse the components</a>
        .
      </p>
    </>
  );
};
