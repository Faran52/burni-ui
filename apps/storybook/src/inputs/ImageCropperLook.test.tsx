import { ImageCropper, type ImageCropperHandle } from '@burni-ui/react';
import { createRef } from 'react';
import {
  describe,
  expect,
  it,
  vi,
} from 'vitest';
import { userEvent } from 'vitest/browser';

import {
  all,
  createStage,
  one,
  still,
} from '../utils/lookUtils.ts';

const stage = createStage();

const ROOT = '.burni-image-cropper';
const VIEWPORT = '.burni-image-cropper__viewport';
const IMAGE = '.burni-image-cropper__image';
const CROP = '.burni-image-cropper__crop';
const GRID = '.burni-image-cropper__grid';
const CORNER = '.burni-image-cropper__corner';
const ZOOM = '.burni-image-cropper__zoom [role="slider"]';

// Red on the left, blue on the right.
const drawing = (width: number, height: number): string => {
  const markup = `
    <svg xmlns="http://www.w3.org/2000/svg" width="${String(width)}" height="${String(height)}">
      <rect width="100%" height="100%" fill="#f00"/>
      <rect x="50%" width="50%" height="100%" fill="#00f"/>
    </svg>`;

  return `data:image/svg+xml,${encodeURIComponent(markup)}`;
};

const PICTURE = drawing(400, 200);

const look = (selector: string, name: string, pseudo?: string): string => {
  const element = one(selector);

  return getComputedStyle(element, pseudo)
    .getPropertyValue(name);
};

// Where the crop is over the picture: x, y, width and height.
const place = (): number[] => {
  const crop = one(CROP).getBoundingClientRect();
  const viewport = one(VIEWPORT).getBoundingClientRect();

  const box = [
    crop.x - viewport.x,
    crop.y - viewport.y,
    crop.width,
    crop.height,
  ];

  return box.map(Math.round);
};

const pointer = (type: string, x: number, y: number): PointerEvent => {
  const viewport = one(VIEWPORT).getBoundingClientRect();

  return new PointerEvent(type, {
    bubbles: true,
    button: 0,
    clientX: viewport.x + x,
    clientY: viewport.y + y,
  });
};

const held = (): boolean => {
  const { dragging, panning } = one(ROOT).dataset;

  return dragging !== undefined || panning !== undefined;
};

// The machine follows the pointer once it says so, and not before.
const grab = async (x: number, y: number): Promise<void> => {
  const down = pointer('pointerdown', x, y);

  document.elementFromPoint(down.clientX, down.clientY)?.dispatchEvent(down);
  await expect.poll(held).toBe(true);
};

const move = (x: number, y: number): void => {
  document.dispatchEvent(pointer('pointermove', x, y));
};

const drop = async (): Promise<void> => {
  document.dispatchEvent(pointer('pointerup', 0, 0));
  await expect.poll(held).toBe(false);
};

const START = [
  40,
  20,
  320,
  160,
];

describe('ImageCropper', () => {
  it('hugs the picture, and shrinks it to the room there is', async () => {
    await stage.draw(<ImageCropper label="Photo" src={PICTURE} />);
    await expect.poll(place).toEqual(START);

    const { width, height } = one(VIEWPORT).getBoundingClientRect();
    const root = one(ROOT).getBoundingClientRect();

    expect(width).toBe(400);
    expect(height).toBe(200);
    expect(root.width).toBe(400);

    await stage.draw(
      <ImageCropper
        key="wide"
        label="Photo"
        src={drawing(1200, 400)}
      />,
    );

    await expect.poll(() => {
      return one(VIEWPORT).getBoundingClientRect().height;
    }).toBe(200);

    const image = one(IMAGE).getBoundingClientRect();

    expect(image.width).toBe(600);
  });

  it('moves in the hand, with its thirds drawn, and stops at the edge', async () => {
    await stage.draw(<ImageCropper label="Photo" src={PICTURE} />);
    await expect.poll(place).toEqual(START);

    const before = look(GRID, 'opacity');

    await grab(200, 100);
    move(210, 95);

    await expect.poll(place).toEqual([
      50,
      15,
      320,
      160,
    ]);

    await expect.poll(() => {
      return look(GRID, 'opacity');
    }).toBe('1');

    move(900, 95);

    await expect.poll(place).toEqual([
      80,
      15,
      320,
      160,
    ]);

    await drop();

    await expect.poll(() => {
      return look(GRID, 'opacity');
    }).toBe('0');

    expect(before).toBe('0');
  });

  it('thins its shade while it is held, and the crop itself never eases', async () => {
    await stage.draw(<ImageCropper label="Photo" src={PICTURE} />);
    await expect.poll(place).toEqual(START);

    const eased = new Set<string>();

    one(CROP)
      .addEventListener('transitionrun', ({ target, propertyName }) => {
        if (target === one(CROP)) {
          eased.add(propertyName);
        }
      });

    const calm = look(CROP, 'box-shadow');

    await grab(200, 100);
    move(210, 95);
    await still(CROP);

    const thin = look(CROP, 'box-shadow');

    await drop();

    await expect.poll(() => {
      return look(CROP, 'box-shadow');
    }).toBe(calm);

    expect(thin).not.toBe(calm);
    expect([...eased]).toEqual(['box-shadow']);
  });

  it('resizes from a corner and from an edge', async () => {
    await stage.draw(<ImageCropper label="Photo" src={PICTURE} />);
    await expect.poll(place).toEqual(START);

    await grab(358, 178);
    move(308, 148);

    await expect.poll(place).toEqual([
      40,
      20,
      270,
      130,
    ]);

    await drop();

    await grab(42, 80);
    move(62, 80);

    await expect.poll(place).toEqual([
      60,
      20,
      250,
      130,
    ]);

    await drop();
  });

  it('marks each corner on its own two sides', async () => {
    await stage.draw(<ImageCropper label="Photo" src={PICTURE} />);
    await expect.poll(place).toEqual(START);

    const sides = all(CORNER)
      .map((corner) => {
        const mark = getComputedStyle(corner, '::before');

        return `${String(corner.dataset.position)} ${mark.borderWidth}`;
      });

    const sizing = look(CORNER, 'box-sizing', '::before');

    // Outside the crop they would be cut off at the edge of the picture.
    expect(sizing).toBe('border-box');

    expect(sides).toEqual([
      'ne 3px 3px 0px 0px',
      'se 0px 3px 3px 0px',
      'sw 0px 0px 3px 3px',
      'nw 3px 0px 0px 3px',
    ]);
  });

  it('is round for an avatar, and stays a square box as it is resized', async () => {
    await stage.draw(
      <ImageCropper
        label="Photo"
        src={PICTURE}
        cropShape="circle"
      />,
    );

    await expect.poll(place).toEqual([
      120,
      20,
      160,
      160,
    ]);

    const radius = look(CROP, 'border-radius');
    const thirds = all(GRID);

    await grab(278, 178);
    move(248, 148);

    await expect.poll(place).toEqual([
      120,
      20,
      130,
      130,
    ]);

    await drop();

    expect(radius).toBe('50%');
    expect(thirds).toHaveLength(0);
  });

  it('zooms the picture under the crop, which can then be panned', async () => {
    await stage.draw(<ImageCropper label="Photo" src={PICTURE} />);
    await expect.poll(place).toEqual(START);

    const still = look(VIEWPORT, 'cursor');

    one(ZOOM).focus();
    await userEvent.keyboard('{End}');

    await expect.poll(() => {
      return one(IMAGE).getBoundingClientRect().width;
    }).toBe(2000);

    const free = look(VIEWPORT, 'cursor');
    const { x } = one(IMAGE).getBoundingClientRect();

    await grab(10, 10);
    move(40, 10);

    await expect.poll(() => {
      return one(IMAGE).getBoundingClientRect().x - x;
    }).toBe(30);

    const panning = look(VIEWPORT, 'cursor');

    await drop();

    const crop = place();

    expect(still).toBe('auto');
    expect(free).toBe('grab');
    expect(panning).toBe('grabbing');
    expect(crop).toEqual(START);
  });

  it('rings the crop for the keyboard, inside the frame', async () => {
    await stage.draw(<ImageCropper label="Photo" src={PICTURE} />);
    await expect.poll(place).toEqual(START);

    const before = look(CROP, 'outline-style');

    await userEvent.tab();

    await still(CROP);

    const after = look(CROP, 'outline-style');
    const offset = look(CROP, 'outline-offset');

    expect(before).toBe('none');
    expect(after).toBe('solid');
    expect(offset).toBe('-2px');
  });

  it('cuts out what is under the crop, at the size of the picture', async () => {
    const ref = createRef<ImageCropperHandle>();
    const onCropChange = vi.fn();

    // Drawn at half its size.
    stage.host().style.width = '200px';

    await stage.draw(
      <ImageCropper
        ref={ref}
        label="Photo"
        src={PICTURE}
        aspectRatio={1}
        onCropChange={onCropChange}
      />,
    );

    await expect.poll(place).toEqual([
      60,
      10,
      80,
      80,
    ]);

    await grab(100, 50);
    move(130, 50);

    await expect.poll(place).toEqual([
      90,
      10,
      80,
      80,
    ]);

    await drop();

    const file = await ref.current?.getCroppedImage();

    if (!file) {
      throw new Error('Nothing was cut out.');
    }

    const cut = await createImageBitmap(file);
    const canvas = new OffscreenCanvas(cut.width, cut.height);
    const pen = canvas.getContext('2d');

    pen?.drawImage(cut, 0, 0);

    // The middle of the picture is 20 pixels in from the left of the crop.
    const left = pen?.getImageData(10, 80, 1, 1).data;
    const right = pen?.getImageData(30, 80, 1, 1).data;

    expect(file.type).toBe('image/png');

    expect(onCropChange).toHaveBeenLastCalledWith({
      x: 180,
      y: 20,
      width: 160,
      height: 160,
    });

    expect(cut.width).toBe(160);
    expect(cut.height).toBe(160);

    expect(left).toEqual(new Uint8ClampedArray([
      255,
      0,
      0,
      255,
    ]));

    expect(right).toEqual(new Uint8ClampedArray([
      0,
      0,
      255,
      255,
    ]));
  });
});
