import { FileUpload } from '@burni-ui/react';
import { useState } from 'react';

const MEGABYTE = 1_000_000;

export const Basic = () => {
  const [files, setFiles] = useState<File[]>([]);

  return (
    <FileUpload
      label="Build log"
      value={files}
      onValueChange={setFiles}
    />
  );
};

// A file of another type or size is refused, and the list says why.
export const Limits = () => {
  const [files, setFiles] = useState<File[]>([]);

  return (
    <FileUpload
      label="Screenshots"
      accept="image/*"
      maxFiles={3}
      maxFileSize={MEGABYTE}
      value={files}
      onValueChange={setFiles}
      hint="Up to 3 images of 1 MB each."
    />
  );
};

export const Invalid = () => {
  const [files, setFiles] = useState<File[]>([]);

  return (
    <FileUpload
      label="Licence"
      required
      value={files}
      onValueChange={setFiles}
      error={files.length === 0 ? 'Add the licence file.' : undefined}
    />
  );
};

export const Disabled = () => {
  const [files, setFiles] = useState<File[]>([]);

  return (
    <FileUpload
      label="Build log"
      disabled
      value={files}
      onValueChange={setFiles}
    />
  );
};
