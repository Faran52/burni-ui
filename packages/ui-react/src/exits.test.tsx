import {
  dialogStyles,
  drawerStyles,
  navigationMenuStyles,
  part,
  type StyleArg,
  surface,
} from '@burni-ui/design';
import { Select } from '@components/inputs/select/Select.tsx';
import { NavigationMenu } from '@components/navigation/navigation-menu/NavigationMenu.tsx';
import { Drawer } from '@components/overlays/drawer/Drawer.tsx';
import { FloatingPanel } from '@components/overlays/floating-panel/FloatingPanel.tsx';
import {
  act,
  fireEvent,
  render,
  screen,
  waitFor,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { type FC, useState } from 'react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';

interface Exit {
  readonly component: string;
  readonly Owner: FC;
  // What opens it, by role. Left out where the owner draws it open.
  readonly opener?: 'button' | 'combobox';
  readonly part: string;
  readonly arriving: StyleArg;
  readonly leaving: StyleArg;
}

const ignore = (): void => {
  // Nobody listens here.
};

const agents = [
  {
    value: 'cc',
    label: 'Claude Code',
  },
];

const entries = [
  {
    value: 'docs',
    label: 'Docs',
    links: [
      {
        value: 'start',
        label: 'Start',
        href: '#start',
      },
    ],
  },
];

const DrawerOwner: FC = () => {
  const [open, setOpen] = useState(true);

  return (
    <Drawer
      open={open}
      title="Run settings"
      onClose={() => {
        setOpen(false);
      }}
    >
      Body
    </Drawer>
  );
};

const PanelOwner: FC = () => {
  const [open, setOpen] = useState(true);

  return (
    <FloatingPanel
      open={open}
      title="Build log"
      closeOnEscape
      onClose={() => {
        setOpen(false);
      }}
    >
      Body
    </FloatingPanel>
  );
};

const SelectOwner: FC = () => {
  return (
    <Select
      options={agents}
      value={null}
      onValueChange={ignore}
      label="Agent"
    />
  );
};

const MenuOwner: FC = () => {
  return <NavigationMenu items={entries} label="Main" />;
};

const EXITS: readonly Exit[] = [
  {
    component: 'Drawer',
    Owner: DrawerOwner,
    part: 'drawer',
    arriving: drawerStyles.arriving,
    leaving: drawerStyles.leaving,
  },
  {
    component: 'FloatingPanel',
    Owner: PanelOwner,
    part: 'floating-panel',
    arriving: dialogStyles.arriving,
    leaving: dialogStyles.leaving,
  },
  {
    component: 'OptionPanel',
    Owner: SelectOwner,
    opener: 'combobox',
    part: 'listbox',
    arriving: surface.wide,
    leaving: surface.popGone,
  },
  {
    component: 'NavigationMenu',
    Owner: MenuOwner,
    opener: 'button',
    part: 'navigation-menu__viewport',
    arriving: navigationMenuStyles.arriving,
    leaving: surface.popGone,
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

const isDrawn = (element: Element): boolean => {
  return element.isConnected && element.closest('[hidden]') === null;
};

const frames = async (): Promise<void> => {
  await act(async () => {
    await new Promise(requestAnimationFrame);
    await new Promise(requestAnimationFrame);
  });
};

// happy-dom runs no animation, so one is said to run: what leaves then waits for its end.
const holdExit = (element: HTMLElement): void => {
  const exit = Object.assign(new Animation(), { animationName: 'exit' });

  vi.spyOn(exit, 'playState', 'get').mockReturnValue('running');
  vi.spyOn(element, 'getAnimations').mockReturnValue([exit]);
  element.style.animationName = 'exit';
  element.style.animationDuration = '1s';
};

describe('what closes', () => {
  it.each(EXITS)('stays on the page until it has gone: $component', async ({
    Owner,
    opener,
    part: name,
    arriving,
    leaving,
  }) => {
    render(<Owner />);

    if (opener !== undefined) {
      await userEvent.click(screen.getByRole(opener));
    }

    const panel = await waitFor(() => {
      const found = document.querySelector<HTMLElement>(`.burni-${name}`);

      expect(found?.closest('[hidden]')).toBeNull();

      return found ?? document.body;
    });

    await frames();
    holdExit(panel);

    const before = [wears(panel, arriving), wears(panel, leaving)];

    await userEvent.keyboard('{Escape}');
    await frames();

    const during = [
      wears(panel, arriving),
      wears(panel, leaving),
      isDrawn(panel),
    ];

    fireEvent.animationEnd(panel);

    await waitFor(() => {
      const drawn = isDrawn(panel);

      expect(drawn).toBe(false);
    });

    expect(before).toEqual([true, false]);

    expect(during).toEqual([
      false,
      true,
      true,
    ]);
  });
});
