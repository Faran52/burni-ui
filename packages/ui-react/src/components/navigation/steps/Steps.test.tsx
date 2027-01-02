import {
  part,
  stepsStyles as styles,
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

import { Steps } from './Steps.tsx';

const steps = [
  {
    title: 'Scope',
    content: 'Which sessions the run covers.',
  },
  {
    title: 'Schedule',
    content: 'When it runs.',
  },
  {
    title: 'Review',
    content: 'What it will do.',
  },
];

const wears = (element: Element, style: StyleArg): boolean => {
  return part('', style).className
    .trim()
    .split(' ')
    .every((name) => {
      return element.classList.contains(name);
    });
};

const partsOf = (name: string): Element[] => {
  const found = [...document.querySelectorAll(`.burni-steps__${name}`)];

  return found;
};

const wearing = (name: string, style: StyleArg): boolean[] => {
  return partsOf(name)
    .map((element) => {
      return wears(element, style);
    });
};

const ticksWearing = (style: StyleArg): boolean[] => {
  return partsOf('mark')
    .map((mark) => {
      const shapes = [...mark.querySelectorAll('.burni-icon__shape')];

      return shapes
        .every((shape) => {
          return wears(shape, style);
        });
    });
};

const flagged = (name: string, flag: string): boolean[] => {
  return partsOf(name)
    .map((element) => {
      return element.hasAttribute(flag);
    });
};

describe('Steps', () => {
  it('marks where the reader is, and shows only that panel', () => {
    render(<Steps steps={steps} defaultStep={1} />);

    const scheduleTabSelected = screen.getByRole('tab', { name: 'Schedule' }).getAttribute('aria-selected');

    expect(scheduleTabSelected).toBe('true');
    expect(screen.getByRole('tabpanel').textContent).toBe('When it runs.');
  });

  it('says which step is current on its tab, the one child a tablist allows', () => {
    const { container } = render(<Steps steps={steps} defaultStep={1} />);

    const scheduleTabCurrent = screen.getByRole('tab', { name: 'Schedule' }).getAttribute('aria-current');

    expect(scheduleTabCurrent).toBe('step');

    const currentElements = container.querySelectorAll('[aria-current]');

    expect(currentElements).toHaveLength(1);
  });

  it('moves on when the reader asks for the next one', async () => {
    const user = userEvent.setup();
    const onStepChange = vi.fn();

    render(
      <Steps
        steps={steps}
        onStepChange={onStepChange}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(onStepChange).toHaveBeenCalledWith(1);
  });

  it('jumps to a step that was pressed, unless the steps are taken in order', async () => {
    const user = userEvent.setup();
    const free = vi.fn();
    const ordered = vi.fn();

    const { unmount } = render(
      <Steps
        steps={steps}
        onStepChange={free}
      />,
    );

    await user.click(screen.getByRole('tab', { name: 'Review' }));

    expect(free).toHaveBeenCalledWith(2);

    unmount();

    render(
      <Steps
        steps={steps}
        linear
        onStepChange={ordered}
      />,
    );

    await user.click(screen.getByRole('tab', { name: 'Review' }));

    expect(ordered).not.toHaveBeenCalled();
  });

  it('says it is done once the last step is left behind', async () => {
    const user = userEvent.setup();
    const onStepComplete = vi.fn();

    render(
      <Steps
        steps={steps}
        defaultStep={2}
        onStepComplete={onStepComplete}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(onStepComplete).toHaveBeenCalledOnce();
  });

  it('will not go back from the first step', () => {
    render(<Steps steps={steps} />);

    const isBackButtonDisabled = screen.getByRole('button', { name: 'Back' }).hasAttribute('disabled');

    expect(isBackButtonDisabled).toBe(true);
  });

  it('blocks a step forward while the one it is on is invalid', async () => {
    const user = userEvent.setup();
    const onStepChange = vi.fn();
    const onStepInvalid = vi.fn();

    render(
      <Steps
        steps={steps}
        linear
        isStepValid={(index) => {
          return index !== 0;
        }}
        onStepChange={onStepChange}
        onStepInvalid={onStepInvalid}
      />,
    );

    await user.click(screen.getByRole('button', { name: 'Next' }));

    expect(onStepChange).not.toHaveBeenCalled();
    expect(onStepInvalid).toHaveBeenCalledOnce();
  });

  it('numbers its steps from one', () => {
    render(<Steps steps={steps} />);

    const numbers = partsOf('mark')
      .map((mark) => {
        return mark.textContent;
      });

    expect(numbers).toEqual([
      '1',
      '2',
      '3',
    ]);
  });

  it('shows a note under the title of a step that has one', () => {
    const noted = [
      {
        title: 'Scope',
        note: 'Two minutes',
      },
      { title: 'Review' },
    ];

    render(<Steps steps={noted} />);

    const first = screen.getByRole('tab', { name: /Scope/ });
    const notes = partsOf('note');
    const words = notes
      .map((note) => {
        return note.textContent;
      });
    const inFirst = notes
      .map((note) => {
        return first.contains(note);
      });

    expect(words).toEqual(['Two minutes']);
    expect(inFirst).toEqual([true]);
  });

  it('draws a line between two steps, and none after the last', () => {
    render(<Steps steps={steps} />);

    const lines = partsOf('item')
      .map((item) => {
        return item.querySelectorAll('.burni-steps__separator').length;
      });

    expect(lines).toEqual([
      1,
      1,
      0,
    ]);
  });

  it('sets the step the reader is on apart from the others', () => {
    render(<Steps steps={steps} defaultStep={1} />);

    const marks = wearing('mark', styles.markCurrent);
    const titles = wearing('title', styles.titleCurrent);
    const items = flagged('item', 'data-current');
    const only = [
      false,
      true,
      false,
    ];

    expect(marks).toEqual(only);
    expect(titles).toEqual(only);
    expect(items).toEqual(only);
  });

  it('ticks off the steps left behind, and fills the line after each', () => {
    render(<Steps steps={steps} defaultStep={1} />);

    const marks = wearing('mark', styles.markComplete);
    const flaggedMarks = flagged('mark', 'data-complete');
    const numbersGone = wearing('number', styles.numberGone);
    const lines = wearing('separator', styles.separatorComplete);
    const flaggedLines = flagged('separator', 'data-complete');
    const drawn = ticksWearing(styles.tickDrawn);
    const ready = ticksWearing(styles.tickLine);
    const first = [
      true,
      false,
      false,
    ];

    expect(marks).toEqual(first);
    expect(flaggedMarks).toEqual(first);
    expect(numbersGone).toEqual(first);
    expect(drawn).toEqual(first);

    expect(ready).toEqual([
      false,
      true,
      true,
    ]);

    expect(lines).toEqual([true, false]);
    expect(flaggedLines).toEqual([true, false]);
  });

  it('runs along the line, each step but the last taking its share of it', () => {
    render(<Steps steps={steps} />);

    const orientation = screen.getByRole('tablist').getAttribute('aria-orientation');
    const stretched = wearing('item', styles.itemStretched);
    const upright = [
      ...wearing('list', styles.listVertical),
      ...wearing('item', styles.itemVertical),
      ...wearing('separator', styles.separatorVertical),
    ];

    expect(orientation).toBe('horizontal');

    expect(stretched).toEqual([
      true,
      true,
      false,
    ]);

    expect(upright).not.toContain(true);
  });

  it('stands upright when asked to', () => {
    render(<Steps steps={steps} orientation="vertical" />);

    const orientation = screen.getByRole('tablist').getAttribute('aria-orientation');
    const stretched = wearing('item', styles.itemStretched);
    const lists = wearing('list', styles.listVertical);
    const items = wearing('item', styles.itemVertical);
    const lines = wearing('separator', styles.separatorVertical);

    expect(orientation).toBe('vertical');

    expect(stretched).toEqual([
      false,
      false,
      false,
    ]);

    expect(lists).toEqual([true]);

    expect(items).toEqual([
      true,
      true,
      true,
    ]);

    expect(lines).toEqual([true, true]);
  });

  it('fills its lines from the side the reader starts at', () => {
    const { unmount } = render(<Steps steps={steps} />);
    const ltr = wearing('separator', styles.separatorRtl);

    unmount();
    render(<Material dir="rtl"><Steps steps={steps} /></Material>);

    const rtl = wearing('separator', styles.separatorRtl);

    expect(ltr).toEqual([false, false]);
    expect(rtl).toEqual([true, true]);
  });

  it('offers a step for pressing only when the steps may be taken in any order', () => {
    const { rerender } = render(<Steps steps={steps} />);
    const free = wearing('trigger', styles.triggerLinear);

    rerender(<Steps steps={steps} linear />);

    const ordered = wearing('trigger', styles.triggerLinear);

    expect(free).toEqual([
      false,
      false,
      false,
    ]);

    expect(ordered).toEqual([
      true,
      true,
      true,
    ]);
  });

  it('names its parts for the styles of an app', () => {
    render(<Steps steps={steps} />);

    const list = screen.getByRole('tablist');
    const tabs = screen.getAllByRole('tab');
    const panel = screen.getByRole('tabpanel');
    const next = screen.getByRole('button', { name: 'Next' });
    const lists = partsOf('list');
    const triggers = partsOf('trigger');
    const [firstPanel] = partsOf('panel');
    const words = partsOf('text')
      .map((text) => {
        return text.textContent;
      });
    const holdsNext = partsOf('nav')
      .map((nav) => {
        return nav.contains(next);
      });

    expect(lists).toEqual([list]);
    expect(triggers).toEqual(tabs);
    expect(firstPanel).toBe(panel);

    expect(words).toEqual([
      'Scope',
      'Schedule',
      'Review',
    ]);

    expect(holdsNext).toEqual([true]);
  });
});
