import { Editable } from '@burni-ui/react';
import { useState } from 'react';

// Click the text to edit it. Enter keeps the change, and Escape drops it.
export const Basic = () => {
  const [title, setTitle] = useState('Untitled project');

  return (
    <Editable
      label="Title"
      value={title}
      onValueChange={setTitle}
    />
  );
};
