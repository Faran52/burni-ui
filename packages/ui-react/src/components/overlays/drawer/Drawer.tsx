import {
  cx,
  dialogStyles,
  drawerStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  surface,
} from '@burni-ui/design';
import { useBend } from '@hooks/useBend.ts';
import { useMachine } from '@hooks/useMachine.ts';
import { useMounted } from '@hooks/useMounted.ts';
import { useOpener } from '@hooks/useOpener.ts';
import { Icon } from '@internal';
import { LayerContext, portalToBody } from '@utils/portalUtils.tsx';
import { usePresence } from '@utils/presenceUtils.ts';
import { machinePart } from '@utils/propsUtils.ts';
import * as drawer from '@zag-js/drawer';
import { normalizeProps } from '@zag-js/react';
import { omit } from 'es-toolkit';
import {
  type FC,
  type ReactNode,
  useEffect,
  useId,
  useState,
} from 'react';

import { IconButton } from '../../general/icon-button/IconButton.tsx';
import { useMaterialTier } from '../../layout/material/Material.tsx';

import type { Props as MachineProps } from '@zag-js/drawer';

export type DrawerSide = 'start' | 'end' | 'top' | 'bottom';

export type DrawerSize = 'sm' | 'md' | 'lg';

type Reshaped =
  | 'id'
  | 'dir'
  | 'ids'
  | 'open'
  | 'defaultOpen'
  | 'onOpenChange'
  | 'modal'
  | 'swipeDirection'
  | 'closeOnEscape'
  | 'closeOnInteractOutside'
  | 'triggerValue'
  | 'defaultTriggerValue'
  | 'onTriggerValueChange'
  | 'snapPoints'
  | 'snapPoint'
  | 'defaultSnapPoint'
  | 'onSnapPointChange'
  | 'snapToSequentialPoints'
  | 'stack';

export interface DrawerProps extends PassthroughProps, Omit<MachineProps, Reshaped> {
  // Controlled. Nothing inside owns it.
  readonly open: boolean;
  readonly onClose: () => void;
  readonly children: ReactNode;
  // Required. The accessible name, rendered sr-only when the caller draws its own heading.
  readonly title: string;
  readonly hideTitle?: boolean | undefined;
  readonly note?: string | undefined;
  readonly footer?: ReactNode;
  // The edge of the screen it comes from. `start` and `end` follow the reading direction.
  readonly side?: DrawerSide | undefined;
  // A width off the scale, not a class from the caller.
  readonly size?: DrawerSize | undefined;
  // False for a drawer that must be answered: Escape, the scrim and a swipe stop closing it.
  readonly dismissable?: boolean | undefined;
  readonly closeLabel?: string | undefined;
  readonly className?: string | undefined;
}

const SWIPE = {
  start: 'start',
  end: 'end',
  top: 'up',
  bottom: 'down',
} as const;

const WIDTH = {
  sm: styles.sm,
  md: undefined,
  lg: styles.lg,
} as const;

export const Drawer: FC<DrawerProps> = ({
  open,
  onClose,
  children,
  title,
  hideTitle = false,
  note,
  footer,
  side = 'end',
  size = 'md',
  dismissable = true,
  trapFocus = true,
  preventScroll = true,
  restoreFocus = true,
  closeLabel = 'Close',
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const contentId = elementId ?? `${id}content`;
  const taken = useMounted();
  const flat = useMaterialTier() === 'flat';
  const sheet = side === 'top' || side === 'bottom';
  const [layer, setLayer] = useState<HTMLElement | null>(null);

  const [machineProps, elementProps] = drawer.splitProps(rest);
  const { initialFocusEl, finalFocusEl } = machineProps;
  const findOpener = useOpener(open, contentId);

  const service = useMachine(drawer.machine, {
    ...omit(machineProps, [
      'initialFocusEl',
      'finalFocusEl',
      'snapPoints',
      'snapToSequentialPoints',
      'defaultSnapPoint',
    ]),
    id,
    ids: { content: contentId },
    // A layer is drawn once the page is taken over, and the machine waits one frame for it.
    open: taken && open,
    modal: true,
    trapFocus,
    preventScroll,
    restoreFocus,
    swipeDirection: SWIPE[side],
    // Left out when unset, or an alertdialog loses the machine's choice of its close button.
    ...(initialFocusEl !== undefined && { initialFocusEl }),
    finalFocusEl: () => {
      return finalFocusEl?.() ?? findOpener();
    },
    closeOnEscape: dismissable,
    closeOnInteractOutside: dismissable,
    // Zag 1.50 reports the close again once the exit has run, when the caller already knows.
    onOpenChange: () => {
      if (!open) {
        return;
      }

      onClose();

      // Zag 1.50 leaves a swiped panel where it was let go when the caller keeps it open.
      requestAnimationFrame(() => {
        service.send({ type: 'SNAP_BACK' });
      });
    },
  });

  const api = drawer.connect(service, normalizeProps);
  const {
    mounted,
    exiting,
    setNode,
  } = usePresence(api.open);
  const bend = useBend(setLayer);

  useEffect(() => {
    setNode(layer);
  }, [layer, setNode]);

  const backdropProps = machinePart(
    api.getBackdropProps(),
    'burni-drawer__scrim',
    styles.scrim,
    exiting && styles.scrimLeaving,
  );
  const positionerProps = machinePart(
    api.getPositionerProps(),
    'burni-drawer__positioner',
    styles.positioner,
    mounted && styles.positionerOpen,
    styles[side],
  );
  const contentProps = machinePart(
    api.getContentProps({ draggable: false }),
    cx('burni-drawer', className),
    surface.glass,
    flat && surface.flat,
    styles.root,
    exiting ? styles.leaving : styles.arriving,
    WIDTH[size],
    sheet && styles.sheet,
  );
  const headProps = machinePart(
    dismissable ? api.getGrabberProps() : {},
    'burni-drawer__head',
    dialogStyles.head,
    dialogStyles.headTall,
    styles.head,
  );
  const titleProps = machinePart(
    api.getTitleProps(),
    'burni-drawer__title',
    dialogStyles.title,
    hideTitle && reset.srOnly,
  );
  const gripProps = machinePart(api.getGrabberIndicatorProps(), 'burni-drawer__grip', styles.grip);
  const descriptionProps = machinePart(api.getDescriptionProps(), 'burni-drawer__note', dialogStyles.note);

  return portalToBody(
    <>
      <div {...backdropProps} hidden={!mounted} />
      <div {...positionerProps} hidden={!mounted}>
        <div
          ref={bend}
          {...passthrough(elementProps)}
          {...contentProps}
          hidden={!mounted}
          data-side={side}
        >
          <LayerContext value={layer}>
            <div {...headProps}>
              {side === 'bottom' && dismissable && <div {...gripProps} />}
              <div {...part('burni-drawer__heading', dialogStyles.heading)}>
                <h2 {...titleProps}>
                  {title}
                </h2>
                {note !== undefined && (
                  <p {...descriptionProps}>
                    {note}
                  </p>
                )}
              </div>
              {dismissable && (
                <IconButton
                  label={closeLabel}
                  size="sm"
                  control={api.getCloseTriggerProps()}
                  hideTooltip
                >
                  <Icon name="close" />
                </IconButton>
              )}
            </div>
            <div {...part('burni-drawer__body', dialogStyles.bodyTall, styles.body)}>{children}</div>
            {footer !== undefined && (
              <div {...part('burni-drawer__foot', dialogStyles.foot, dialogStyles.footTall, styles.foot)}>{footer}</div>
            )}
          </LayerContext>
        </div>
      </div>
    </>,
  );
};
