import {
  ariaAttr,
  carouselStyles as styles,
  cx,
  part,
  passthrough,
  type PassthroughProps,
  reset,
  surface,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { useReducedMotion } from '@hooks/useReducedMotion.ts';
import { useSwipe } from '@hooks/useSwipe.ts';
import { Icon } from '@internal';
import { machinePart } from '@utils/propsUtils.ts';
import * as carousel from '@zag-js/carousel';
import { mergeProps, normalizeProps } from '@zag-js/react';
import {
  noop,
  omit,
  range,
} from 'es-toolkit';
import {
  type FC,
  type FocusEvent,
  type KeyboardEvent,
  type ReactNode,
  type UIEvent,
  useCallback,
  useEffect,
  useId,
  useRef,
  useState,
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
  // Controlled, and counted from zero. Leave it off and `defaultPage` starts the machine, which then owns it.
  readonly page?: number | undefined;
  readonly defaultPage?: number | undefined;
  // A swipe is told once it has come to rest, a button as it is pressed.
  readonly onPageChange?: ((page: number) => void)
    | undefined;
  // Each slide fills the whole box, with the controls over it.
  readonly edgeToEdge?: boolean | undefined;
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

interface Ask {
  // The page of the owner at the time.
  readonly from: number | undefined;
}

const SPACING = '12px';
const RING_ROOM = '2px';
const NO_ROOM = '0px';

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
  page,
  defaultPage = 0,
  onPageChange,
  edgeToEdge = false,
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
  const dotsRef = useRef<HTMLDivElement>(null);
  const [playing, setPlaying] = useState(true);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  // The viewport, for as long as the focus is in it.
  const [held, setHeld] = useState<HTMLElement | null>(null);
  const [asked, setAsked] = useState<Ask>();

  const count = items.length;
  const pages = Math.ceil(count / slidesPerPage);
  const rotates = autoplay !== undefined && pages > 1 && !still;
  const rotating = rotates && playing && !hovered && !focused;

  const service = useMachine(carousel.machine, {
    id,
    ids: { root: elementId },
    slideCount: count,
    slidesPerPage,
    page,
    defaultPage,
    spacing: edgeToEdge ? NO_ROOM : SPACING,
    padding: edgeToEdge ? NO_ROOM : RING_ROOM,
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
    onPageChange: (details) => {
      swipe.forget();

      // A slide that leaves with the focus in it would drop it on the page body.
      held?.focus({ preventScroll: true });

      setAsked({ from: page });
      onPageChange?.(details.page);
    },
    onAutoplayStatusChange: (details) => {
      // Zag stops by itself for a hidden tab, and the button has to say so.
      if (rotating && !details.isPlaying) {
        setPlaying(false);
      }
    },
  });
  const { context, send } = service;
  const api = carousel.connect(service, normalizeProps);

  // Reckoned here, since Zag 1.50 finds the slides in view only in a browser, and none added later.
  const shown = Math.min(context.get('page'), pages - 1);
  const first = Math.max(0, Math.min(shown * slidesPerPage, count - slidesPerPage));

  const [start] = useState((rtl ? -first : first) / count);

  // Zag 1.50 scrolls to its first page only after a paint. The snapping makes up for the gaps.
  const standRef = useCallback((viewport: HTMLDivElement) => {
    viewport.scrollLeft = viewport.scrollWidth * start;

    return noop;
  }, [start]);

  // A swipe has moved the slides before the owner is asked, so one that stays has them brought back.
  const refused = page !== undefined && asked?.from === page;

  useEffect(() => {
    if (refused) {
      send({ type: 'PAGE.SCROLL' });
    }
  }, [
    asked,
    refused,
    send,
  ]);

  // Zag 1.50 takes the arrow keys of the whole window in this state, on top of the kit's own.
  const seizesKeys = service.state.matches('focus');

  useEffect(() => {
    send({ type: 'VIEWPORT.BLUR' });
  }, [seizesKeys, send]);

  // In place of Zag's own: 1.50 takes any touch for a swipe, and a finger that rests for the end of it.
  const swipe = useSwipe({
    onTake: () => {
      setPlaying(false);
      send({ type: 'AUTOPLAY.PAUSE' });
    },
    onSettle: () => {
      send({ type: 'USER.SCROLL' });
      send({ type: 'SCROLL.END' });
    },
  });

  const onViewportScroll = (event: UIEvent<HTMLElement>): void => {
    const dots = dotsRef.current;

    swipe.onScroll();

    if (dots !== null) {
      spreadDots(dots, context.get('pageSnapPoints'), event.currentTarget.scrollLeft);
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

  const rootProps = machinePart(
    api.getRootProps(),
    cx('burni-carousel', className),
    styles.root,
    edgeToEdge && styles.rootEdge,
  );
  const heldViewport = mergeProps(api.getItemGroupProps(), hold, {
    onKeyDown: onViewportKeyDown,
    onFocus: (event: FocusEvent<HTMLElement>) => {
      setHeld(event.currentTarget);
    },
    onBlur: () => {
      setHeld(null);
    },
  });
  const heldPager = mergeProps(api.getControlProps(), hold);
  const viewportProps = machinePart(
    heldViewport,
    'burni-carousel__viewport',
    reset.focusRing,
    styles.viewport,
    edgeToEdge && styles.viewportEdge,
  );
  const pagerProps = machinePart(heldPager, 'burni-carousel__pager', styles.pager);
  const controlsProps = part(
    'burni-carousel__controls',
    edgeToEdge && surface.glass,
    styles.controls,
    edgeToEdge && styles.controlsEdge,
  );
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
        ref={standRef}
        onScroll={onViewportScroll}
        onScrollEnd={swipe.onScrollEnd}
        onTouchStart={swipe.onTouchStart}
        onTouchMove={swipe.onTouchMove}
        onTouchEnd={swipe.onTouchEnd}
        onTouchCancel={swipe.onTouchCancel}
        onWheel={swipe.onWheel}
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
        <div {...controlsProps}>
          <div {...pagerProps}>
            {previousStep}
            <div {...dotsProps} ref={dotsRef}>
              {range(pages)
                .map((index) => {
                  const current = index === shown;
                  const indicatorProps = api.getIndicatorProps({ index });
                  const dotProps = machinePart(
                    indicatorProps,
                    'burni-carousel__dot',
                    reset.bareButton,
                    reset.focusRing,
                    styles.dot,
                    edgeToEdge && styles.dotEdge,
                    current && styles.dotCurrent,
                  );
                  const markProps = part(
                    'burni-carousel__mark',
                    styles.dotMark,
                    current && styles.dotMarkCurrent,
                  );

                  return (
                    <button
                      key={index}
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
