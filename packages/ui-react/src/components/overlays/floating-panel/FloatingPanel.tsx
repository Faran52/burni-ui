import {
  cx,
  dialogStyles,
  floatingPanelStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  surface,
} from '@burni-ui/design';
import { useBend } from '@hooks/useBend.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { useOpener } from '@hooks/useOpener.ts';
import { useStageTravel } from '@hooks/useStageTravel.ts';
import { Icon } from '@internal';
import { portalToBody } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';
import { machinePart } from '@utils/propsUtils.ts';
import * as floatingPanel from '@zag-js/floating-panel';
import { mergeProps, normalizeProps } from '@zag-js/react';
import { omit } from 'es-toolkit';
import {
  type FC,
  type KeyboardEvent,
  type ReactNode,
  useEffect,
  useEffectEvent,
  useId,
  useLayoutEffect,
  useState,
} from 'react';

import { IconButton } from '../../general/icon-button/IconButton.tsx';
import { useMaterialTier } from '../../layout/material/Material.tsx';

import type { Props as MachineProps } from '@zag-js/floating-panel';

type Reshaped =
  | 'id'
  | 'dir'
  | 'ids'
  | 'open'
  | 'defaultOpen'
  | 'onOpenChange'
  | 'translations'
  | 'strategy'
  | 'disabled'
  | 'persistRect'
  | 'getAnchorPosition';

export interface FloatingPanelProps extends PassthroughProps, Omit<MachineProps, Reshaped> {
  // Controlled. Nothing inside owns it.
  readonly open: boolean;
  readonly onClose: () => void;
  readonly children: ReactNode;
  // Required. The accessible name, and what the panel is moved by.
  readonly title: string;
  readonly closeLabel?: string | undefined;
  readonly minimizeLabel?: string | undefined;
  readonly maximizeLabel?: string | undefined;
  readonly restoreLabel?: string | undefined;
  readonly className?: string | undefined;
}

const EDGES = [
  'n',
  'e',
  's',
  'w',
] as const;

const CORNERS = [
  'ne',
  'se',
  'sw',
  'nw',
] as const;

// Over the page and under every dialog and popup, which stand at 60. The machine counts the panels.
const LEVEL = 'calc(40 + var(--z-index, 0))';

const MIN_SIZE = {
  width: 240,
  height: 120,
};

export const FloatingPanel: FC<FloatingPanelProps> = ({
  open,
  onClose,
  children,
  title,
  resizable = true,
  draggable = true,
  minSize = MIN_SIZE,
  allowOverflow = true,
  gridSize = 1,
  closeLabel = 'Close',
  minimizeLabel = 'Minimise',
  maximizeLabel = 'Maximise',
  restoreLabel = 'Restore',
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const contentId = elementId ?? `${id}content`;
  const flat = useMaterialTier() === 'flat';
  const [panel, setPanel] = useState<HTMLElement | null>(null);

  const [machineProps, elementProps] = floatingPanel.splitProps(rest);
  const {
    finalFocusEl,
    restoreFocus = true,
    onStageChange,
  } = machineProps;
  const findOpener = useOpener(open, contentId);
  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(open);
  const bend = useBend(setPanel);

  const close = (): void => {
    if (open) {
      onClose();
    }
  };

  // Only focus the panel had: the page stays usable, so it may be somewhere else by now.
  const findFocus = (): HTMLElement | null => {
    const { activeElement, body } = document;

    if (activeElement !== body && panel?.contains(activeElement) !== true) {
      return null;
    }

    return finalFocusEl?.() ?? findOpener();
  };

  const service = useMachine(floatingPanel.machine, {
    ...omit(machineProps, ['finalFocusEl', 'strategy']),
    id,
    ids: { content: contentId },
    // Closed until it is drawn, since Zag 1.50 neither centres nor focuses a panel that starts open,
    // and until it has left the screen, since closing puts it back to its first place and size.
    open: mounted && panel !== null,
    resizable,
    draggable,
    minSize,
    allowOverflow,
    gridSize,
    onOpenChange: close,
    onStageChange: (details) => {
      look();
      onStageChange?.(details);
    },
    finalFocusEl: findFocus,
  });

  const api = floatingPanel.connect(service, normalizeProps);
  const minimized = service.computed('isMinimized');
  const maximized = service.computed('isMaximized');
  const {
    bodyRef,
    controlsRef,
    look,
  } = useStageTravel(service.context.get('stage'), panel);

  // Zag 1.50 gives the focus back when it closes, and not when it is taken off the page.
  const giveBack = useEffectEvent(() => {
    if (open && restoreFocus) {
      findFocus()?.focus({ preventScroll: true });
    }
  });

  const arrive = useEffectEvent(() => {
    // Zag 1.50 fits a panel to the screen when the screen changes, and not when the panel opens.
    api.setSize(api.size);
  });

  useLayoutEffect(() => {
    if (api.open) {
      arrive();
    }
  }, [api.open]);

  useEffect(() => {
    return () => {
      giveBack();
    };
  }, []);

  useEffect(() => {
    setNode(panel);
  }, [panel, setNode]);

  // Zag 1.50 moves a panel by its arrow keys even when it is not draggable.
  const hold = (event: KeyboardEvent): void => {
    if (!draggable && event.target === event.currentTarget && event.key.startsWith('Arrow')) {
      event.preventDefault();
    }
  };

  const placeProps = mergeProps(api.getPositionerProps(), { style: { zIndex: LEVEL } });
  const positionerProps = machinePart(placeProps, 'burni-floating-panel__positioner');
  const heldProps = mergeProps(api.getContentProps(), { onKeyDown: hold });
  const contentProps = machinePart(
    heldProps,
    cx('burni-floating-panel', className),
    reset.focusRing,
    surface.glass,
    flat && surface.flat,
    exiting ? surface.slabGone : surface.slab,
    exiting && surface.leaving,
    exiting ? dialogStyles.leaving : dialogStyles.arriving,
    styles.root,
    api.open && styles.open,
    maximized && styles.maximized,
  );
  const headProps = machinePart(api.getHeaderProps(), 'burni-floating-panel__head', styles.head);
  // A title bar keeps the arrow, as a window of the system does.
  const barProps = mergeProps(api.getDragTriggerProps(), { style: { cursor: 'default' } });
  const dragProps = machinePart(barProps, 'burni-floating-panel__drag', styles.drag);
  const titleProps = machinePart(
    api.getTitleProps(),
    'burni-floating-panel__title',
    dialogStyles.title,
    styles.title,
  );
  const actionsProps = machinePart(api.getControlProps(), 'burni-floating-panel__actions', styles.actions);
  const bodyProps = machinePart(
    api.getBodyProps(),
    'burni-floating-panel__body',
    dialogStyles.bodyTall,
    styles.body,
  );
  // One button there and back: Zag 1.50 has two and hides the pressed one, which drops the focus.
  const minimizeProps = api.getStageTriggerProps({ stage: minimized ? 'default' : 'minimized' });
  const maximizeProps = api.getStageTriggerProps({ stage: maximized ? 'default' : 'maximized' });

  return portalToBody(
    <div {...positionerProps}>
      <div
        ref={bend}
        {...passthrough(elementProps)}
        {...contentProps}
      >
        <div {...headProps}>
          <div {...dragProps}>
            <h2 {...titleProps}>{title}</h2>
          </div>
          <div {...actionsProps}>
            {resizable && (
              <div ref={controlsRef} {...part('burni-floating-panel__stages', styles.actions)}>
                {!maximized && (
                  <IconButton
                    label={minimized ? restoreLabel : minimizeLabel}
                    size="sm"
                    control={minimizeProps}
                    hideTooltip
                  >
                    <Icon name={minimized ? 'restore' : 'minus'} />
                  </IconButton>
                )}
                {!minimized && (
                  <IconButton
                    label={maximized ? restoreLabel : maximizeLabel}
                    size="sm"
                    control={maximizeProps}
                    hideTooltip
                  >
                    <Icon name={maximized ? 'restore' : 'maximize'} />
                  </IconButton>
                )}
              </div>
            )}
            <IconButton
              label={closeLabel}
              size="sm"
              onClick={close}
              hideTooltip
            >
              <Icon name="close" />
            </IconButton>
          </div>
        </div>
        <div ref={bodyRef} {...bodyProps}>{children}</div>
        {resizable && !minimized && !maximized && (
          <>
            {EDGES
              .map((axis) => {
                const edgeProps = machinePart(
                  api.getResizeTriggerProps({ axis }),
                  'burni-floating-panel__edge',
                  styles.edge,
                );

                return <div key={axis} {...edgeProps} />;
              })}
            {CORNERS
              .map((axis) => {
                const cornerProps = machinePart(
                  api.getResizeTriggerProps({ axis }),
                  'burni-floating-panel__corner',
                  styles.corner,
                  styles[axis],
                );

                return <div key={axis} {...cornerProps} />;
              })}
          </>
        )}
      </div>
    </div>,
  );
};
