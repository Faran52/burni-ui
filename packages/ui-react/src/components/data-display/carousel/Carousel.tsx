import {
  ariaAttr,
  carouselStyles as styles,
  cx,
  part,
  passthrough,
  type PassthroughProps,
  reset,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { useReducedMotion } from '@hooks/useReducedMotion.ts';
import { Icon } from '@internal';
import { machinePart } from '@utils/propsUtils.ts';
import * as carousel from '@zag-js/carousel';
import { mergeProps, normalizeProps } from '@zag-js/react';
import { omit, range } from 'es-toolkit';
import {
  type FC,
  type KeyboardEvent,
  type ReactNode,
  type TouchEvent,
  type UIEvent,
  useEffect,
  useId,
  useRef,
  useState,
  type WheelEvent,
} from 'react';

import { Button, type ButtonActionProps } from '../../general/button/Button.tsx';
import { IconButton } from '../../general/icon-button/IconButton.tsx';
import { useDirection } from '../../layout/material/Material.tsx';

import { spreadDots } from './utils/dotUtils.ts';

export interface CarouselItem {
  readonly value: string;
  readonly content: ReactNode;
}

export interface CarouselProps extends PassthroughProps {
  readonly items: readonly CarouselItem[];
  // Names the region, so two on one page are distinguishable.
  readonly label: string;
  readonly slidesPerPage?: number | undefined;
  // Milliseconds each page stands before the next takes its place. Omit it and nothing moves by itself.
  readonly autoplay?: number | undefined;
  readonly previousLabel?: string | undefined;
  readonly nextLabel?: string | undefined;
  readonly pauseLabel?: string | undefined;
  readonly playLabel?: string | undefined;
  // Both count from one.
  readonly slideLabel?: ((place: number, count: number) => string)
    | undefined;
  readonly pageLabel?: ((page: number) => string)
    | undefined;
  readonly className?: string | undefined;
}

const SPACING = '12px';
const RING_ROOM = '2px';

const placeOf = (place: number, count: number): string => {
  return `${String(place)} of ${String(count)}`;
};

const goTo = (page: number): string => {
  return `Go to page ${String(page)}`;
};

export const Carousel: FC<CarouselProps> = ({
  items,
  label,
  slidesPerPage = 1,
  autoplay,
  previousLabel = 'Previous page',
  nextLabel = 'Next page',
  pauseLabel = 'Pause rotation',
  playLabel = 'Start rotation',
  slideLabel = placeOf,
  pageLabel = goTo,
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const rtl = useDirection() === 'rtl';
  const still = useReducedMotion();
  const viewportRef = useRef<HTMLDivElement>(null);
  const dotsRef = useRef<HTMLDivElement>(null);
  const touchXRef = useRef(0);
  const touchYRef = useRef(0);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);

  const count = items.length;
  const pages = Math.ceil(count / slidesPerPage);
  const rotates = autoplay !== undefined && pages > 1 && !still;
  const rotating = rotates && playing && !hovered && !focused;

  const service = useMachine(carousel.machine, {
    id,
    ids: { root: elementId },
    slideCount: count,
    slidesPerPage,
    spacing: SPACING,
    padding: RING_ROOM,
    loop: autoplay !== undefined,
    autoplay: rotating && { delay: autoplay },
    translations: {
      item: (index, total) => {
        return slideLabel(index + 1, total);
      },
      indicator: (index) => {
        return pageLabel(index + 1);
      },
    },
    onPageChange: () => {
      const viewport = viewportRef.current;

      // A slide that leaves with the focus in it would drop it on the page body.
      if (viewport?.contains(document.activeElement) === true) {
        viewport.focus({ preventScroll: true });
      }
    },
    onAutoplayStatusChange: (details) => {
      // Zag stops by itself for a hidden tab, and the button has to say so.
      if (rotating && !details.isPlaying) {
        setPlaying(false);
      }
    },
  });
  const { send } = service;
  const api = carousel.connect(service, normalizeProps);

  // Zag 1.50 takes the arrow keys of the whole window in this state, on top of the kit's own.
  const seizesKeys = service.state.matches('focus');

  useEffect(() => {
    send({ type: 'VIEWPORT.BLUR' });
  }, [seizesKeys, send]);

  // Zag 1.50 ignores a start while it waits for a scroll to end, and a swipe past the last page never scrolls.
  useEffect(() => {
    if (rotating) {
      send({ type: 'SCROLL.END' });
      send({ type: 'AUTOPLAY.START' });
    }
  }, [rotating, send]);

  // In place of Zag's own: 1.50 takes any touch for a swipe, and leaves them all alone while it rotates.
  const takeOver = (across: number, down: number): void => {
    if (Math.abs(across) > Math.abs(down)) {
      setPlaying(false);
      send({ type: 'AUTOPLAY.PAUSE' });
      send({ type: 'USER.SCROLL' });
    }
  };

  const onViewportTouchStart = ({ touches }: TouchEvent): void => {
    for (const { clientX, clientY } of Array.from(touches)) {
      touchXRef.current = clientX;
      touchYRef.current = clientY;
    }
  };

  const onViewportTouchMove = ({ touches }: TouchEvent): void => {
    for (const { clientX, clientY } of Array.from(touches)) {
      takeOver(clientX - touchXRef.current, clientY - touchYRef.current);
    }
  };

  const onViewportWheel = ({ deltaX, deltaY }: WheelEvent): void => {
    takeOver(deltaX, deltaY);
  };

  const onViewportScroll = (event: UIEvent<HTMLElement>): void => {
    const dots = dotsRef.current;

    if (dots !== null) {
      spreadDots(dots, api.pageSnapPoints, event.currentTarget.scrollLeft);
    }
  };

  const onViewportKeyDown = (event: KeyboardEvent<HTMLElement>): void => {
    if (event.target !== event.currentTarget || event.altKey || event.ctrlKey || event.metaKey) {
      return;
    }

    const moves = new Map([
      [rtl ? 'ArrowLeft' : 'ArrowRight', api.scrollNext],
      [rtl ? 'ArrowRight' : 'ArrowLeft', api.scrollPrev],
      ['Home', () => {
        api.scrollTo(0);
      }],
      ['End', () => {
        api.scrollTo(pages - 1);
      }],
    ]);
    const move = moves.get(event.key);

    if (move !== undefined) {
      event.preventDefault();
      move();
    }
  };

  const hold = {
    onPointerEnter: () => {
      setHovered(true);
    },
    onPointerLeave: () => {
      setHovered(false);
    },
    onFocus: () => {
      setFocused(true);
    },
    onBlur: () => {
      setFocused(false);
    },
  };

  const step = (control: ButtonActionProps['control'], back: boolean): ReactNode => {
    const spent = back ? !api.canScrollPrev : !api.canScrollNext;
    // A disabled button lets go of the focus it was pressed with.
    const stepControl = {
      ...control,
      'disabled': undefined,
      'aria-disabled': ariaAttr(spent),
      'aria-label': back ? previousLabel : nextLabel,
    };

    const style = [styles.step, spent && styles.stepSpent];

    return (
      <Button
        control={stepControl}
        variant="ghost"
        size="sm"
        style={style}
      >
        <Icon name={back ? 'chevronLeft' : 'chevronRight'} size={14} />
      </Button>
    );
  };

  // Reckoned here, since Zag 1.50 finds the slides in view only in a browser, and none added later.
  const first = Math.max(0, Math.min(api.page * slidesPerPage, count - slidesPerPage));
  const rootProps = machinePart(api.getRootProps(), cx('burni-carousel', className), styles.root);
  const heldViewport = mergeProps(api.getItemGroupProps(), hold, { onKeyDown: onViewportKeyDown });
  const heldPager = mergeProps(api.getControlProps(), hold);
  const viewportProps = machinePart(heldViewport, 'burni-carousel__viewport', reset.focusRing, styles.viewport);
  const pagerProps = machinePart(heldPager, 'burni-carousel__pager', styles.pager);
  const previousStep = step(api.getPrevTriggerProps(), true);
  const nextStep = step(api.getNextTriggerProps(), false);
  const dotsProps = machinePart(api.getIndicatorGroupProps(), 'burni-carousel__dots', styles.dots);

  return (
    <div
      {...rootProps}
      aria-label={label}
      {...passthrough(rest)}
    >
      <div
        {...viewportProps}
        ref={viewportRef}
        onScroll={onViewportScroll}
        onTouchStart={onViewportTouchStart}
        onTouchMove={onViewportTouchMove}
        onWheel={onViewportWheel}
        role="group"
        aria-label={label}
      >
        {items
          .map((item, index) => {
            const itemProps = omit(api.getItemProps({ index }), ['aria-hidden']);
            const slideProps = machinePart(itemProps, 'burni-carousel__slide', styles.slide);

            return (
              <div
                key={item.value}
                {...slideProps}
                inert={index < first || index >= first + slidesPerPage}
              >
                {item.content}
              </div>
            );
          })}
      </div>
      {pages > 1 && (
        <div {...part('burni-carousel__controls', styles.controls)}>
          <div {...pagerProps}>
            {previousStep}
            <div {...dotsProps} ref={dotsRef}>
              {range(pages)
                .map((page) => {
                  const current = page === api.page;
                  const indicatorProps = api.getIndicatorProps({ index: page });
                  const dotProps = machinePart(
                    indicatorProps,
                    'burni-carousel__dot',
                    reset.bareButton,
                    reset.focusRing,
                    styles.dot,
                    current && styles.dotCurrent,
                  );
                  const markProps = part(
                    'burni-carousel__mark',
                    styles.dotMark,
                    current && styles.dotMarkCurrent,
                  );

                  return (
                    <button
                      key={page}
                      {...dotProps}
                      type="button"
                      aria-current={ariaAttr(current)}
                    >
                      <span {...markProps} />
                    </button>
                  );
                })}
            </div>
            {nextStep}
          </div>
          {rotates && (
            <IconButton
              label={playing ? pauseLabel : playLabel}
              size="sm"
              onClick={() => {
                setPlaying(!playing);
              }}
            >
              <Icon name={playing ? 'pause' : 'play'} size={14} />
            </IconButton>
          )}
        </div>
      )}
    </div>
  );
};
