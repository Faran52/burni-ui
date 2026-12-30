import { Editable, Stack } from '@burni-ui/react';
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

// A double click opens it, for text that is also clicked for other reasons.
export const DoubleClick = () => {
  const [name, setName] = useState('Run 4128');
  return (
    <Editable
      label="Run name"
      activationMode="dblclick"
      value={name}
      onValueChange={setName}
    />
  );
};

// The commit fires once, when the reader is done, which is the moment to save.
export const Commit = () => {
  const [title, setTitle] = useState('Weekly report');
  const [saved, setSaved] = useState('Weekly report');
  return (
    <Editable
      label="Report"
      value={title}
      onValueChange={setTitle}
      onValueCommit={setSaved}
      hint={`Saved as ${saved}.`}
    />
  );
};

// One to read, one out of use and one with an error.
export const States = () => {
  const [text, setText] = useState('Quarterly plan');
  return (
    <Stack gap="md" align="start">
      <Editable
        label="Read only"
        readOnly
        value={text}
        onValueChange={setText}
      />
      <Editable
        label="Disabled"
        disabled
        value={text}
        onValueChange={setText}
      />
      <Editable
        label="Invalid"
        error="Another plan has this name."
        value={text}
        onValueChange={setText}
      />
    </Stack>
  );
};
