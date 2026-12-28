import {
  avatarStyles as styles,
  cx,
  passthrough,
} from '@linteljs/design';
import * as avatar from '@zag-js/avatar';
import { normalizeProps } from '@zag-js/react';
import { last } from 'es-toolkit';
import { useId } from 'react';

import { machinePart } from '@utils/propsUtils.ts';

import { useMachine } from '@hooks/useMachine.ts';

import type { PassthroughProps } from '@linteljs/design';
import type { LoadStatus } from '@zag-js/avatar';
import type { FC, ReactNode } from 'react';

export type AvatarSize = 'sm' | 'md' | 'lg';

export interface AvatarProps extends PassthroughProps {
  // The accessible name in both states, and what the initials are read off.
  readonly name: string;
  readonly src?: string | undefined;
  readonly size?: AvatarSize | undefined;
  readonly fallback?: ReactNode | undefined;
  readonly onStatusChange?: ((status: LoadStatus) => void)
    | undefined;
  readonly className?: string | undefined;
}

const initials = (name: string): string => {
  const words = name.trim().split(/\s+/u);
  const first = words[0]?.[0] ?? '';
  const surname = words.length > 1 ? last(words)?.[0] ?? '' : '';

  return `${first}${surname}`;
};

export const Avatar: FC<AvatarProps> = ({
  name,
  src,
  size = 'md',
  fallback,
  onStatusChange,
  className,
  ...rest
}) => {
  const id = useId();

  const service = useMachine(avatar.machine, {
    id,
    onStatusChange: (details) => {
      onStatusChange?.(details.status);
    },
  });

  const api = avatar.connect(service, normalizeProps);

  return (
    <span
      {...passthrough(rest)}
      {...machinePart(
        api.getRootProps(),
        cx('ljd-avatar', className),
        styles.root,
        styles[size],
      )}
    >
      {src !== undefined && (
        <img
          {...machinePart(api.getImageProps(), 'ljd-avatar__image', styles.image)}
          src={src}
          alt={name}
        />
      )}
      <span
        {...machinePart(api.getFallbackProps(), 'ljd-avatar__fallback', styles.fallback)}
        role="img"
        aria-label={name}
      >
        {fallback ?? initials(name)}
      </span>
    </span>
  );
};
