import {
  lensMap,
  type LensSize,
  lensStyles as styles,
  part,
} from '@burni-ui/design';
import { useRefraction } from '@components/layout/material/Material.tsx';
import {
  type FC,
  type ReactNode,
  useId,
  useState,
} from 'react';

export interface LensProps {
  // What lies under the knob, drawn again to be bent. Without it the knob is clear and bends nothing.
  readonly children?: ReactNode;
  readonly size: LensSize;
  readonly held: boolean;
  readonly flat: boolean;
  // Moved in both directions, not along one.
  readonly round?: boolean | undefined;
}

// The map moves a point by half of this at most.
const STRENGTH = 10;
const SOFTNESS = 0.3;

export const Lens: FC<LensProps> = ({
  children,
  size,
  held,
  flat,
  round = false,
}) => {
  const id = useId();
  const [map, setMap] = useState<string>();
  const refraction = useRefraction();
  const glass = held && !flat;

  if (glass && map === undefined && children !== undefined) {
    setMap(lensMap(size) ?? '');
  }

  const bend = !refraction || map === undefined || map === '' ? 'none' : `url("#${id}")`;

  const sceneProps = part('burni-lens__scene', styles.scene, styles.bent(bend));

  return (
    <span aria-hidden="true" {...part('burni-lens', styles.lens, glass && styles.lensHeld)}>
      <svg
        width={0}
        height={0}
        {...part('burni-lens__defs', styles.defs)}
      >
        <filter
          id={id}
          x={0}
          y={0}
          width={size.width}
          height={size.height}
          filterUnits="userSpaceOnUse"
          primitiveUnits="userSpaceOnUse"
          colorInterpolationFilters="sRGB"
        >
          <feImage
            href={map}
            x={0}
            y={0}
            width={size.width}
            height={size.height}
            preserveAspectRatio="none"
            result="map"
          />
          <feDisplacementMap
            in="SourceGraphic"
            in2="map"
            scale={STRENGTH}
            xChannelSelector="R"
            yChannelSelector="G"
          />
          <feGaussianBlur stdDeviation={SOFTNESS} />
        </filter>
      </svg>
      <span {...part('burni-lens__clip', styles.clip)}>
        <span {...sceneProps}>
          <span {...part('burni-lens__copy', styles.copy, round && styles.copyRound)}>{children}</span>
        </span>
        <span {...part('burni-lens__cover', styles.cover, glass && styles.coverHeld)} />
      </span>
      {!flat && <span {...part('burni-lens__rim', styles.rim, glass && styles.rimHeld)} />}
    </span>
  );
};
