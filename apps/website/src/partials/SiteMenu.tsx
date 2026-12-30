import { Drawer, IconButton } from '@burni-ui/react';
import { useRef, useState } from 'react';

import { SideNav } from './SideNav.tsx';

interface SiteMenuProps {
  readonly current: string;
  readonly repository: string;
}

// The list of pages on a screen too narrow to keep it beside the page.
export const SiteMenu = ({ current, repository }: SiteMenuProps) => {
  const [open, setOpen] = useState(false);
  const followedRef = useRef(false);

  const show = () => {
    followedRef.current = false;
    setOpen(true);
  };

  const close = () => {
    setOpen(false);
  };

  const follow = () => {
    followedRef.current = true;
    setOpen(false);
  };

  // The drawer gives focus back to its button, unless the reader has gone to another page.
  const finalFocusEl = () => {
    return followedRef.current ? document.querySelector<HTMLElement>('main h1') : null;
  };

  const control = { 'aria-expanded': open };

  return (
    <div className="site-menu">
      <IconButton
        label="Menu"
        variant="ghost"
        control={control}
        onClick={show}
      >
        <svg
          width="16"
          height="16"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
          strokeLinecap="round"
        >
          <path d="M2.5 4.5h11M2.5 8h11M2.5 11.5h11" />
        </svg>
      </IconButton>
      <Drawer
        className="site-drawer"
        title="Documentation"
        side="start"
        size="sm"
        open={open}
        onClose={close}
        finalFocusEl={finalFocusEl}
        footer={<a className="quiet" href={repository}>GitHub</a>}
      >
        <SideNav current={current} onFollow={follow} />
      </Drawer>
    </div>
  );
};
