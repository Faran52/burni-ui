import { TagsInput } from '@burni-ui/react';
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
