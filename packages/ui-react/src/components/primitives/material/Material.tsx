import {
  cx,
  materialStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
} from '@burni-ui/design';
import {
  createContext,
  type FC,
  type ReactNode,
  use,
} from 'react';

export type MaterialTier = 'chrome' | 'flat';

export type Direction = 'ltr' | 'rtl';

export interface MaterialProps extends PassthroughProps {
  readonly children: ReactNode;
  // Either one unset, a nested Material keeps its parent's.
  readonly tier?: MaterialTier | undefined;
  readonly dir?: Direction | undefined;
  readonly className?: string | undefined;
}

const MaterialContext = createContext<MaterialTier>('chrome');

const DirectionContext = createContext<Direction>('ltr');

// Context, not `when.ancestor`: every popup portals out, so no tier root is its DOM ancestor.
export const useMaterialTier = (): MaterialTier => {
  return use(MaterialContext);
};

export const useDirection = (): Direction => {
  return use(DirectionContext);
};

export const Material: FC<MaterialProps> = ({
  children,
  tier: ownTier,
  dir,
  className,
  ...rest
}) => {
  const parentTier = useMaterialTier();
  const inherited = useDirection();
  const tier = ownTier ?? parentTier;

  const rootProps = part(cx('burni-material-root', className), styles.root);

  return (
    <MaterialContext value={tier}>
      <DirectionContext value={dir ?? inherited}>
        <div
          data-material={tier}
          dir={dir}
          {...passthrough(rest)}
          {...rootProps}
        >
          {children}
        </div>
      </DirectionContext>
    </MaterialContext>
  );
};
