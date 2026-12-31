import {
  collapsibleContent,
  type DescriptionProps,
  type ErrorProps,
  field,
  type FieldParts,
  part,
  type StyleArg,
} from '@burni-ui/design';
import { keptInLayout, machinePart } from '@utils/propsUtils.ts';
import { omit } from 'es-toolkit';
import {
  createContext,
  type FC,
  type ReactNode,
  use,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

import { Collapsible } from '../collapsible/Collapsible.tsx';

interface NoteProps {
  readonly text: ReactNode;
  readonly look: DescriptionProps & Partial<Pick<ErrorProps, 'role'>>;
  readonly atEnd?: boolean | undefined;
}

export interface FieldNotesProps {
  readonly api: FieldParts;
  readonly hint: ReactNode;
  readonly error: ReactNode;
  // On the line of a name, where a note that rose from below would push the name about.
  readonly inline?: boolean | undefined;
  readonly style?: StyleArg;
}

// Where an InputGroup shows the notes of its field, clear of the row its add-ons stand in.
export const NotesSlotContext = createContext<HTMLElement | null>(null);

const Note: FC<NoteProps> = ({
  text,
  look,
  atEnd = false,
}) => {
  const [last, setLast] = useState(text);
  const present = text !== undefined;

  if (present && text !== last) {
    setLast(text);
  }

  return (
    <Collapsible open={present}>
      {(api) => {
        const content = api.getContentProps();
        const foldProps = machinePart(
          keptInLayout(content),
          'burni-field__fold',
          collapsibleContent.block,
          field.noteFold,
          !api.visible && field.noteGone,
        );

        return (
          <span {...foldProps}>
            <span {...part('burni-field__slot', collapsibleContent.item, atEnd && field.noteEnd)}>
              {present && <span {...look}>{text}</span>}
              {!present && api.visible && (
                <span {...omit(look, ['id', 'role'])} aria-hidden="true">{last}</span>
              )}
            </span>
          </span>
        );
      }}
    </Collapsible>
  );
};

// What a field says under its control. A note on its way out is there for the eye alone.
export const FieldNotes: FC<FieldNotesProps> = ({
  api,
  hint,
  error,
  inline = false,
  style,
}) => {
  const slot = use(NotesSlotContext);
  const notes = (
    <span {...part('burni-field__notes', field.notes, style)}>
      <Note text={hint} look={api.getHintProps(field.note)} />
      <Note
        text={error}
        look={api.getErrorProps(field.note)}
        atEnd={!inline}
      />
    </span>
  );

  return slot === null ? notes : createPortal(notes, slot);
};
