import { mergeProps } from '@zag-js/react';
import { type ButtonHTMLAttributes, useState } from 'react';

import { useNarrowWindow } from './useNarrowWindow.ts';

type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement>;

export interface PickerOpeningProps {
  // Left out, the width of the window decides.
  readonly modal: boolean | undefined;
  readonly popupOpen: boolean;
  readonly popupButton: ButtonProps;
  readonly disabled: boolean;
  readonly triggerLabel: string;
}

export interface PickerOpening {
  readonly asWindow: boolean;
  readonly windowOpen: boolean;
  readonly closeWindow: () => void;
  // Another for each opening of the window.
  readonly opening: number;
  readonly triggerProps: ButtonProps;
}

// Whether a picker opens by its field or in the middle of the window, and the button that opens it.
export const usePickerOpening = ({
  modal,
  popupOpen,
  popupButton,
  disabled,
  triggerLabel,
}: PickerOpeningProps): PickerOpening => {
  const narrow = useNarrowWindow();
  const wanted = modal ?? narrow;
  // The way it last opened, which a window that is resized or turned does not change until it opens again.
  const [opened, setOpened] = useState<boolean>();
  const [windowOpen, setWindowOpen] = useState(false);
  const [opening, setOpening] = useState(0);

  const windowTrigger = {
    // By which a popup that closes in a window made narrow finds the button to give the focus back to.
    'id': popupButton.id,
    'disabled': disabled,
    'aria-label': triggerLabel,
    'aria-haspopup': 'dialog',
    'aria-expanded': windowOpen,
    'onClick': () => {
      setOpened(true);
      setOpening(opening + 1);
      setWindowOpen(true);
    },
  } as const;
  const popupTrigger = mergeProps(popupButton, {
    onClick: () => {
      setOpened(false);
    },
  });
  const byWindow = windowOpen || (wanted && !popupOpen);

  const state = {
    asWindow: opened ?? wanted,
    windowOpen,
    closeWindow: () => {
      setWindowOpen(false);
    },
    opening,
    triggerProps: byWindow ? windowTrigger : popupTrigger,
  };

  return state;
};
