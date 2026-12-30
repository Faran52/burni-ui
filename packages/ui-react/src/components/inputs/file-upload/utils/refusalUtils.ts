export type FileRefusal = 'type' | 'size' | 'count' | 'duplicate';

interface Refusal {
  readonly code: string;
  readonly reason: FileRefusal;
}

const REFUSALS: readonly Refusal[] = [
  {
    code: 'FILE_INVALID_TYPE',
    reason: 'type',
  },
  {
    code: 'FILE_TOO_LARGE',
    reason: 'size',
  },
  {
    code: 'TOO_MANY_FILES',
    reason: 'count',
  },
  {
    code: 'FILE_EXISTS',
    reason: 'duplicate',
  },
];

const LABELS: Readonly<Record<FileRefusal, string>> = {
  type: 'This type is not accepted',
  size: 'Too large',
  count: 'Too many files',
  duplicate: 'Already added',
};

// What Zag takes two files to be the same by.
export const fileKey = (file: File): string => {
  return `${file.name}|${String(file.size)}|${file.type}`;
};

export const refusalLabels = (reason: FileRefusal): string => {
  return LABELS[reason];
};

export const refusalsOf = (codes: readonly string[]): FileRefusal[] => {
  return REFUSALS
    .filter(({ code }) => {
      return codes.includes(code);
    })
    .map(({ reason }) => {
      return reason;
    });
};
