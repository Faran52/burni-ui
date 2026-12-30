import {
  code as codeStyles,
  type DiffFile,
  diffStyles as styles,
  part,
  reset,
} from '@burni-ui/design';
import { useScrollTabIndex } from '@hooks/useScrollTabIndex.ts';
import {
  type FC,
  Fragment,
  useRef,
} from 'react';

import { DiffLine } from './DiffLine.tsx';

export interface DiffFileViewProps {
  readonly file: DiffFile;
}

export const DiffFileView: FC<DiffFileViewProps> = ({ file }) => {
  const bodyRef = useRef<HTMLPreElement>(null);
  const scrollTabIndex = useScrollTabIndex(bodyRef);

  return (
    <div {...part('burni-diff__file', codeStyles.well, codeStyles.mixed)}>
      {file.file !== undefined && (
        <div {...part('burni-diff__head', styles.head)}>
          <span {...part('burni-diff__name', styles.name)}>{file.file}</span>
          <span {...part('burni-diff__added', styles.addedCount)}>{`+${String(file.added)}`}</span>
          <span {...part('burni-diff__removed', styles.removedCount)}>{`−${String(file.removed)}`}</span>
        </div>
      )}
      <pre
        ref={bodyRef}
        dir="ltr"
        tabIndex={scrollTabIndex}
        {...part('burni-diff__body', reset.focusRing, codeStyles.text, styles.body)}
      >
        <code {...part('burni-diff__code', styles.code)}>
          {file.sections
            .map(({ range, rows }, index) => {
              return (
                <Fragment key={`section:${String(index)}`}>
                  <span {...part('burni-diff__range', styles.range, index > 0 && styles.rangeNext)}>{range}</span>
                  {rows
                    .map((row, position) => {
                      return <DiffLine key={`row:${String(position)}`} row={row} />;
                    })}
                </Fragment>
              );
            })}
        </code>
      </pre>
    </div>
  );
};
