import {
  cx,
  passthrough,
  type PassthroughProps,
  qRCodeStyles as styles,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { machinePart } from '@utils/propsUtils.ts';
import * as qrCode from '@zag-js/qr-code';
import { normalizeProps } from '@zag-js/react';
import { type FC, useId } from 'react';

export interface QRCodeProps extends PassthroughProps {
  // What a scan reads. Past 2,331 bytes there is no code for it, and drawing one throws.
  readonly value: string;
  // Says where the code leads: a screen reader hears this and nothing of the value.
  readonly label: string;
  // The side in pixels, quiet zone included.
  readonly size?: number | undefined;
  readonly className?: string | undefined;
}

// Four modules of quiet is what the standard asks for, and Zag 1.49 leaves one.
const ENCODING: qrCode.Props['encoding'] = {
  ecc: 'M',
  border: 4,
};

export const QRCode: FC<QRCodeProps> = ({
  value,
  label,
  size = 160,
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const service = useMachine(qrCode.machine, {
    id,
    ids: { root: elementId },
    value,
    encoding: ENCODING,
  });
  const api = qrCode.connect(service, normalizeProps);

  const rootProps = machinePart(api.getRootProps(), cx('burni-qr-code', className), styles.root);
  const frameProps = machinePart(api.getFrameProps(), 'burni-qr-code__frame', styles.frame);

  return (
    <div {...passthrough(rest)} {...rootProps}>
      <svg
        {...frameProps}
        role="img"
        aria-label={label}
        width={size}
        height={size}
      >
        <path {...api.getPatternProps()} />
      </svg>
    </div>
  );
};
