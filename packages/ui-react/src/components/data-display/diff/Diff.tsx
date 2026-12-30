import {
  cx,
  diffFiles,
  type DiffHunk,
  diffStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';
import { type FC, useMemo } from 'react';

import { DiffFileView } from './partials/DiffFileView.tsx';

export interface DiffProps extends PassthroughProps {
  readonly hunks: readonly DiffHunk[];
  // Any alias a fence carries. Read from the name of each file when left out.
  readonly language?: string | undefined;
  readonly className?: string | undefined;
}

export type { DiffHunk } from '@burni-ui/design';

export const Diff: FC<DiffProps> = ({
  hunks,
  language,
  className,
  ...rest
}) => {
  const files = useMemo(() => {
    return diffFiles(hunks, language);
  }, [hunks, language]);

  const rootProps = part(cx('burni-diff', className), styles.root);

  return (
    <div
      {...passthrough(rest)}
      {...rootProps}
    >
      {files
        .map((file) => {
          return <DiffFileView key={file.file ?? ''} file={file} />;
        })}
    </div>
  );
};
