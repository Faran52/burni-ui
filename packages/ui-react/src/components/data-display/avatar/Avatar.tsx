import {
  avatarStyles as styles,
  cx,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { keptInLayout, machinePart } from '@utils/propsUtils.ts';
import * as avatar from '@zag-js/avatar';
import { normalizeProps } from '@zag-js/react';
import {
  type FC,
  type ReactNode,
  useId,
} from 'react';

import type { LoadStatus } from '@zag-js/avatar';

export type AvatarSize = 'sm' | 'md' | 'lg';

export interface AvatarProps extends PassthroughProps {
  // The accessible name in both states, and what the initials are read off.
  readonly name: string;
  readonly src?: string | undefined;
  readonly size?: AvatarSize | undefined;
  readonly fallback?: ReactNode;
  readonly onStatusChange?: ((status: LoadStatus) => void)
    | undefined;
  readonly className?: string | undefined;
}

const initials = (name: string): string => {
  const words = name
    .trim()
    .split(/\s+/u);

  return words
    .filter((_, index) => {
      return index === 0 || index === words.length - 1;
    })
    .flatMap((word) => {
      // By character: `charAt` cuts an emoji in half.
      return Array.from(word).slice(0, 1);
    })
    .join('');
};

export const Avatar: FC<AvatarProps> = ({
  name,
  src,
  size = 'md',
  fallback,
  onStatusChange,
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();

  const service = useMachine(avatar.machine, {
    id,
    ids: { root: elementId },
    onStatusChange: (details) => {
      onStatusChange?.(details.status);
    },
  });

  const api = avatar.connect(service, normalizeProps);

  const rootProps = machinePart(
    api.getRootProps(),
    cx('burni-avatar', className),
    styles.root,
    styles[size],
  );
  const imageProps = machinePart(api.getImageProps(), 'burni-avatar__image', styles.image);
  const zagFallback = api.getFallbackProps();
  const fallbackProps = machinePart(keptInLayout(zagFallback), 'burni-avatar__fallback', styles.fallback);

  return (
    <span
      {...passthrough(rest)}
      {...rootProps}
    >
      {src !== undefined && (
        <img
          {...imageProps}
          src={src}
          alt={name}
        />
      )}
      <span
        {...fallbackProps}
        role="img"
        aria-label={name}
      >
        {fallback ?? initials(name)}
      </span>
    </span>
  );
};
