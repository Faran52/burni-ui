import {
  collapsibleContent,
  contentSurface,
  disclosureCardStyles as styles,
  part,
  reset,
  type StyleArg,
} from '@burni-ui/design';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { Material } from '../../layout/material/Material.tsx';

import { type CardTone, DisclosureCard } from './DisclosureCard.tsx';

const classOf = (name: string): string | null | undefined => {
  return document.querySelector(`.burni-dcard${name}`)?.getAttribute('class');
};

const worn = (name: string, ...look: readonly StyleArg[]): string => {
  return part(`burni-dcard${name}`, ...look).className;
};

describe('DisclosureCard', () => {
  it('is worth reading closed, because most are never opened', () => {
    render(<DisclosureCard summary="Tool execution" meta="git status">Body</DisclosureCard>);

    const trigger = screen.getByRole('button', { name: /Tool execution/ });

    expect(trigger.textContent).toContain('git status');

    const triggerExpanded = trigger.getAttribute('aria-expanded');

    expect(triggerExpanded).toBe('false');
  });

  it('opens itself when a failure should not need finding', () => {
    render(
      <DisclosureCard
        summary="Failed"
        tone="error"
        defaultOpen
      >
        Body
      </DisclosureCard>,
    );

    const failedButtonExpanded = screen.getByRole('button', { name: /Failed/ }).getAttribute('aria-expanded');

    expect(failedButtonExpanded)
      .toBe('true');
  });

  it('hands the change to whoever owns the state', async () => {
    const user = userEvent.setup();
    const onOpenChange = vi.fn();

    render(
      <DisclosureCard
        summary="Run"
        open={false}
        onOpenChange={onOpenChange}
      >
        Body
      </DisclosureCard>,
    );

    await user.click(screen.getByRole('button', { name: /Run/ }));

    expect(onOpenChange).toHaveBeenCalledWith(true);
  });

  it('opens and closes by itself for an owner who does not listen', async () => {
    const user = userEvent.setup();

    render(<DisclosureCard summary="Run">Body</DisclosureCard>);

    const trigger = screen.getByRole('button', { name: 'Run' });

    await user.click(trigger);

    const opened = trigger.getAttribute('aria-expanded');

    await user.click(trigger);

    const closed = trigger.getAttribute('aria-expanded');

    expect(opened).toBe('true');
    expect(closed).toBe('false');
  });

  it.each([
    [
      'neutral',
      undefined,
      undefined,
      false,
    ],
    [
      'warn',
      contentSurface.warn,
      contentSurface.inkWarn,
      styles.metaToned,
    ],
    [
      'error',
      contentSurface.error,
      contentSurface.inkError,
      styles.metaToned,
    ],
  ] as const)('colours the card, its icon and its figure: %s', (tone: CardTone, surface, ink, figure) => {
    render(
      <DisclosureCard
        summary="Run"
        tone={tone}
        icon="!"
        meta="2s"
      >
        Body
      </DisclosureCard>,
    );

    const card = classOf('');
    const icon = classOf('__icon');
    const meta = classOf('__meta');
    const cardLook = worn('', contentSurface.base, surface, styles.card);
    const iconLook = worn('__icon', styles.icon, ink);
    const metaLook = worn('__meta', styles.meta, figure);

    expect(card).toBe(cardLook);
    expect(icon).toBe(iconLook);
    expect(meta).toBe(metaLook);
  });

  it('takes no colour unless it is told to', () => {
    render(<DisclosureCard summary="Run" meta="2s">Body</DisclosureCard>);

    const meta = classOf('__meta');
    const icon = classOf('__icon');
    const metaLook = worn('__meta', styles.meta);

    expect(meta).toBe(metaLook);
    expect(icon).toBeUndefined();
  });

  it('draws no figure it was not given', () => {
    render(<DisclosureCard summary="Run">Body</DisclosureCard>);

    const meta = classOf('__meta');

    expect(meta).toBeUndefined();
  });

  it('is opaque on a flat surface', () => {
    render(
      <Material tier="flat">
        <DisclosureCard summary="Run">Body</DisclosureCard>
      </Material>,
    );

    const card = classOf('');
    const look = worn('', contentSurface.base, contentSurface.flat, styles.card);

    expect(card).toBe(look);
  });

  it.each([
    [
      'vertical',
      false,
      false,
    ],
    [
      'vertical',
      true,
      styles.markOpen,
    ],
    [
      'horizontal',
      false,
      styles.markHorizontal,
    ],
    [
      'horizontal',
      true,
      styles.markOpenHorizontal,
    ],
  ] as const)('turns its mark the way it opens: %s, open %s', (orientation, open, turn) => {
    render(
      <DisclosureCard
        summary="Run"
        orientation={orientation}
        open={open}
      >
        Body
      </DisclosureCard>,
    );

    const mark = classOf('__mark');
    const look = worn('__mark', styles.mark, turn);

    expect(mark).toBe(look);
  });

  it.each(['vertical', 'horizontal'] as const)('lays every part out for the way it stands: %s', (orientation) => {
    render(
      <DisclosureCard
        summary="Run"
        meta="2s"
        orientation={orientation}
      >
        Body
      </DisclosureCard>,
    );

    const aside = orientation === 'horizontal';
    const names = [
      '',
      '__trigger',
      '__summary',
      '__meta',
      '__panel',
      '__fold',
      '__body',
    ];
    const drawn = names.map(classOf);
    const looks = [
      worn('', contentSurface.base, styles.card, aside && styles.cardHorizontal),
      worn('__trigger', reset.bareButton, reset.focusRing, styles.trigger, aside && styles.triggerHorizontal),
      worn('__summary', styles.summary, aside && styles.summaryHorizontal),
      worn('__meta', styles.meta, aside && styles.metaHorizontal),
      worn('__panel', collapsibleContent.block, aside && collapsibleContent.inline),
      worn('__fold', collapsibleContent.item),
      worn('__body', styles.body, aside && styles.bodyHorizontal),
    ];

    expect(drawn).toEqual(looks);
  });

  it.each([
    [
      'neutral',
      'vertical',
      null,
      null,
    ],
    [
      'error',
      'horizontal',
      'error',
      'horizontal',
    ],
  ] as const)('marks what an app may style it by: %s, %s', (tone, orientation, toneMark, wayMark) => {
    render(
      <DisclosureCard
        summary="Run"
        tone={tone}
        orientation={orientation}
      >
        Body
      </DisclosureCard>,
    );

    const card = document.querySelector('.burni-dcard');
    const marks = ['data-tone', 'data-orientation']
      .map((name) => {
        return card?.getAttribute(name);
      });

    expect(marks).toEqual([toneMark, wayMark]);
  });
});
