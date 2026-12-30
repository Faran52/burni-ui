import { CodeBlock } from '@burni-ui/react';

import { GuideHeading } from '../partials/GuideHeading.tsx';
import { linkTo } from '../utils/routeUtils.ts';

const FIELD = `<Input
  label="Email"
  hint="We only write about your order."
  error={error}
  value={email}
  onValueChange={setEmail}
/>`;

const SUBMIT = `const save = (event: FormEvent<HTMLFormElement>) => {
  event.preventDefault();

  send(new FormData(event.currentTarget));
};

<form onSubmit={save}>
  <Input label="Name" name="name" required value={name} onValueChange={setName} />
  <Select label="Plan" name="plan" options={PLANS} value={plan} onValueChange={setPlan} />
  <Button type="submit" variant="primary">Save</Button>
</form>`;

const OWN = `<Field label="Starts on" error={error}>
  {(control) => <input type="date" {...control} />}
</Field>`;

export const Forms = () => {
  return (
    <>
      <GuideHeading guide="forms" title="Labels and errors" />
      <p>
        Every field takes a label. Hide it with hideLabel where the page already says it, and a screen reader still
        reads it. Pass an error to mark the field invalid, and take it away once the value is right.
      </p>
      <CodeBlock code={FIELD} language="tsx" />

      <GuideHeading guide="forms" title="Hold the value" />
      <p>
        You hold what a field contains: give it value and onValueChange. onValueChange is called with the new value,
        not with an event. A choice nobody has made yet is null.
      </p>

      <GuideHeading guide="forms" title="Send a form" />
      <p>
        A field with a name is sent with its form like any input of the browser, a
        {' '}
        <a href={linkTo('components', 'select')}>Select</a>
        {' '}
        too. A required field that is empty stops the form.
      </p>
      <CodeBlock code={SUBMIT} language="tsx" />

      <GuideHeading guide="forms" title="Bring your own control" />
      <p>
        <a href={linkTo('components', 'field')}>Field</a>
        {' '}
        puts the same label, hint and error around any control. Spread what it hands you on the element that takes
        the focus.
      </p>
      <CodeBlock code={OWN} language="tsx" />

      <GuideHeading guide="forms" title="Group fields" />
      <p>
        <a href={linkTo('components', 'fieldset')}>Fieldset</a>
        {' '}
        names a set of fields and disables them together.
        {' '}
        <a href={linkTo('components', 'input-group')}>InputGroup</a>
        {' '}
        joins a field to what goes before or after it.
      </p>
    </>
  );
};
