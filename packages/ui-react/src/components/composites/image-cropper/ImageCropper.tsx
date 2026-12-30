import {
  cx,
  imageCropperStyles as styles,
  part,
  passthrough,
  type PassthroughProps,
  reset,
} from '@burni-ui/design';
import { useMachine } from '@hooks/useMachine.ts';
import { Slider } from '@primitives/slider/Slider.tsx';
import { machinePart } from '@utils/propsUtils.ts';
import * as imageCropper from '@zag-js/image-cropper';
import { mergeProps, normalizeProps } from '@zag-js/react';
import { omit, pick } from 'es-toolkit';
import {
  type FC,
  type PointerEvent,
  type Ref,
  useEffect,
  useEffectEvent,
  useId,
  useImperativeHandle,
} from 'react';

import type {
  CropData,
  GetCroppedImageOptions,
  Props as MachineProps,
} from '@zag-js/image-cropper';

type Reshaped
  = | 'id'
    | 'dir'
    | 'ids'
    | 'translations'
    | 'initialCrop'
    | 'fixedCropArea'
    | 'zoom'
    | 'defaultZoom'
    | 'onZoomChange'
    | 'rotation'
    | 'defaultRotation'
    | 'onRotationChange'
    | 'flip'
    | 'defaultFlip'
    | 'onFlipChange'
    | 'onCropChange'
    | 'zoomSensitivity'
    | 'nudgeStep'
    | 'nudgeStepShift'
    | 'nudgeStepCtrl';

// In pixels of the picture itself, however large it is drawn.
export type ImageCrop = Pick<CropData, 'x'
  | 'y'
  | 'width'
  | 'height'>;

export type CroppedImageOptions = Omit<GetCroppedImageOptions, 'output'>;

export interface ImageCropperHandle {
  // A PNG at the picture's own size, unless told otherwise. A round crop gives the square around it.
  // Null before the picture has loaded, or when it is from another site and `crossOrigin` is not set.
  readonly getCroppedImage: (options?: CroppedImageOptions) => Promise<Blob | null>;
}

export interface ImageCropperProps extends PassthroughProps, Omit<MachineProps, Reshaped> {
  readonly ref?: Ref<ImageCropperHandle> | undefined;
  readonly src: string;
  readonly crossOrigin?: 'anonymous' | 'use-credentials' | undefined;
  // Required. The accessible name of the whole.
  readonly label: string;
  // Fires when the picture has loaded, and then through every move, resize and zoom.
  readonly onCropChange?: ((crop: ImageCrop) => void)
    | undefined;
  readonly cropLabel?: string | undefined;
  readonly cropInstructions?: string | undefined;
  readonly cropValueLabel?: ((crop: ImageCrop) => string)
    | undefined;
  readonly zoomLabel?: string | undefined;
  readonly className?: string | undefined;
}

const EDGES = [
  'n',
  'e',
  's',
  'w',
] as const;

const CORNERS = [
  'ne',
  'se',
  'sw',
  'nw',
] as const;

const AXES = ['horizontal', 'vertical'] as const;

const MIN_SIZE = 40;
const ZOOM_STEP = 0.05;
const SLIDER_STEP = 0.01;
const PERCENT = 100;

const percent = (zoom: number): string => {
  const rounded = Math.round(zoom * PERCENT);

  return `${String(rounded)}%`;
};

const sayCrop = ({
  x,
  y,
  width,
  height,
}: ImageCrop): string => {
  return `${String(width)} by ${String(height)} pixels, ${String(x)} from the left, ${String(y)} from the top`;
};

// Zag 1.49 drags by any button, and the release of a right click never reaches it.
const holdOtherButtons = (event: PointerEvent): void => {
  if (event.button !== 0) {
    event.stopPropagation();
  }
};

export const ImageCropper: FC<ImageCropperProps> = ({
  ref,
  src,
  crossOrigin,
  label,
  onCropChange,
  cropShape = 'rectangle',
  minWidth = MIN_SIZE,
  minHeight = MIN_SIZE,
  maxWidth = Infinity,
  maxHeight = Infinity,
  minZoom = 1,
  maxZoom = 5,
  zoomStep = ZOOM_STEP,
  cropLabel = 'Crop',
  cropInstructions = 'Arrow keys move the crop. Alt with an arrow key resizes it. Plus and minus zoom.',
  cropValueLabel = sayCrop,
  zoomLabel = 'Zoom',
  className,
  id: elementId,
  ...rest
}) => {
  const id = useId();
  const [machineProps, elementProps] = imageCropper.splitProps(rest);

  const service = useMachine(imageCropper.machine, {
    ...pick(machineProps, ['aspectRatio', 'getRootNode']),
    id,
    ids: { root: elementId },
    cropShape,
    minWidth,
    minHeight,
    maxWidth,
    maxHeight,
    minZoom,
    maxZoom,
    zoomStep,
    defaultZoom: Math.max(1, minZoom),
  });

  const api = imageCropper.connect(service, normalizeProps);
  const ready = service.computed('isImageReady') && service.computed('isMeasured');
  const crop = ready
    ? pick(api.getCropData(), [
        'x',
        'y',
        'width',
        'height',
      ])
    : undefined;

  const report = useEffectEvent(() => {
    if (crop !== undefined) {
      onCropChange?.(crop);
    }
  });

  useEffect(() => {
    report();
  }, [
    crop?.x,
    crop?.y,
    crop?.width,
    crop?.height,
  ]);

  useImperativeHandle(ref, () => {
    const handle: ImageCropperHandle = {
      getCroppedImage: async (options) => {
        const image = await api.getCroppedImage({
          ...options,
          output: 'blob',
        });

        return image instanceof Blob ? image : null;
      },
    };

    return handle;
  });

  // Zag 1.49 reads the figures out on every move, and calls the group a word no prop can translate.
  const groupProps = omit(api.getRootProps(), [
    'aria-live',
    'aria-description',
    'aria-roledescription',
  ]);
  const namedProps = mergeProps(groupProps, { 'aria-label': label });
  const rootProps = machinePart(
    namedProps,
    cx('burni-image-cropper', className),
    styles.root,
  );
  const heldProps = mergeProps(api.getViewportProps(), { onPointerDownCapture: holdOtherButtons });
  const inHand = api.dragging || api.panning;
  const viewportProps = machinePart(
    heldProps,
    'burni-image-cropper__viewport',
    styles.viewport,
    api.zoom > 1 && styles.pannable,
    api.panning && styles.panning,
  );
  // A new picture starts afresh: Zag 1.49 gives it a new crop under the old zoom.
  const freshProps = mergeProps(api.getImageProps(), { onLoad: api.reset });
  const imageProps = machinePart(
    freshProps,
    'burni-image-cropper__image',
    styles.image,
  );
  const areaProps = omit(api.getSelectionProps(), ['aria-roledescription']);
  const saidProps = mergeProps(areaProps, {
    'aria-label': cropLabel,
    'aria-description': cropInstructions,
    'aria-valuetext': crop && cropValueLabel(crop),
  });
  const selectionProps = machinePart(
    saidProps,
    'burni-image-cropper__crop',
    reset.focusRing,
    styles.selection,
    cropShape === 'circle' && styles.circle,
    inHand && styles.held,
  );

  return (
    <div {...passthrough(elementProps)} {...rootProps}>
      <div {...viewportProps}>
        <img
          {...imageProps}
          src={src}
          crossOrigin={crossOrigin}
          alt=""
        />
        <div {...selectionProps}>
          {cropShape === 'rectangle' && AXES
            .map((axis) => {
              const gridProps = machinePart(
                api.getGridProps({ axis }),
                'burni-image-cropper__grid',
                styles.grid,
                styles[axis],
                inHand && styles.gridShown,
              );

              return <div key={axis} {...gridProps} />;
            })}
          {EDGES
            .map((position) => {
              const edgeProps = machinePart(
                api.getHandleProps({ position }),
                'burni-image-cropper__edge',
                styles.edge,
              );

              return <div key={position} {...edgeProps} />;
            })}
          {CORNERS
            .map((position) => {
              const cornerProps = machinePart(
                api.getHandleProps({ position }),
                'burni-image-cropper__corner',
                styles.corner,
                styles[position],
              );

              return <div key={position} {...cornerProps} />;
            })}
        </div>
      </div>
      {maxZoom > minZoom && (
        <div {...part('burni-image-cropper__zoom', styles.zoom)}>
          <Slider
            label={zoomLabel}
            value={api.zoom}
            onValueChange={api.setZoom}
            min={minZoom}
            max={maxZoom}
            step={SLIDER_STEP}
            disabled={!ready}
            formatValue={percent}
          />
        </div>
      )}
    </div>
  );
};
