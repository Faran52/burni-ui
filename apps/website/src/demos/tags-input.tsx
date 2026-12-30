import { Stack, TagsInput } from '@burni-ui/react';
import { useState } from 'react';

// Enter adds a tag, and Backspace takes the last one away.
export const Basic = () => {
  const [tags, setTags] = useState<readonly string[]>(['design', 'react']);

  return (
    <TagsInput
      label="Labels"
      value={tags}
      onValueChange={setTags}
    />
  );
};

// Past the limit, no more tags are added.
export const Limited = () => {
  const [tags, setTags] = useState<readonly string[]>(['Ada']);

  return (
    <TagsInput
      label="Reviewers"
      max={3}
      hint="Three at most."
      value={tags}
      onValueChange={setTags}
    />
  );
};

// A pasted list becomes one tag for each value, and what is not an address is refused.
export const Emails = () => {
  const [emails, setEmails] = useState<readonly string[]>(['ada@example.com']);
  const [refused, setRefused] = useState(false);

  const change = (next: readonly string[]) => {
    setRefused(false);
    setEmails(next);
  };

  return (
    <TagsInput
      label="Invite"
      placeholder="name@example.com"
      addOnPaste
      validate={({ inputValue }) => {
        return inputValue.includes('@');
      }}
      onValueInvalid={() => {
        setRefused(true);
      }}
      error={refused ? 'Type a whole email address.' : undefined}
      value={emails}
      onValueChange={change}
    />
  );
};

// Small, read only and disabled.
export const States = () => {
  const [tags, setTags] = useState<readonly string[]>(['design', 'react']);
  return (
    <Stack gap="md" align="stretch">
      <TagsInput
        label="Small"
        size="sm"
        value={tags}
        onValueChange={setTags}
      />
      <TagsInput
        label="Read only"
        readOnly
        value={tags}
        onValueChange={setTags}
      />
      <TagsInput
        label="Disabled"
        disabled
        value={tags}
        onValueChange={setTags}
      />
    </Stack>
  );
};
