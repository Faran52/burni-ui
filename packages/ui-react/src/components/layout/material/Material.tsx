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
  // Any one unset, a nested Material keeps its parent's.
  readonly tier?: MaterialTier | undefined;
  readonly dir?: Direction | undefined;
  // Glass bends what is behind its edge, where the browser can: Chromium, so far.
  readonly refraction?: boolean | undefined;
  readonly className?: string | undefined;
}

const MaterialContext = createContext<MaterialTier>('chrome');

const DirectionContext = createContext<Direction>('ltr');

const RefractionContext = createContext(true);

// Context, not `when.ancestor`: every popup portals out, so no tier root is its DOM ancestor.
export const useMaterialTier = (): MaterialTier => {
  return use(MaterialContext);
};

export const useDirection = (): Direction => {
  return use(DirectionContext);
};

export const useRefraction = (): boolean => {
  return use(RefractionContext);
};

export const Material: FC<MaterialProps> = ({
  children,
  tier: ownTier,
  dir,
  refraction,
  className,
  ...rest
}) => {
  const parentTier = useMaterialTier();
  const inherited = useDirection();
  const bends = useRefraction();
  const tier = ownTier ?? parentTier;

  const rootProps = part(cx('burni-material-root', className), styles.root);

  return (
    <MaterialContext value={tier}>
      <DirectionContext value={dir ?? inherited}>
        <RefractionContext value={refraction ?? bends}>
          <div
            data-material={tier}
            dir={dir}
            {...passthrough(rest)}
            {...rootProps}
          >
            {children}
          </div>
        </RefractionContext>
      </DirectionContext>
    </MaterialContext>
  );
};
