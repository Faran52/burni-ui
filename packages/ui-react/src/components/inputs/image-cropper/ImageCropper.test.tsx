import { imageCropperStyles, part } from '@burni-ui/design';
import {
  act,
  render,
  screen,
} from '@testing-library/react';
import { userEvent } from '@testing-library/user-event';
import { createRef } from 'react';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import { ImageCropper, type ImageCropperHandle } from './ImageCropper.tsx';

const PICTURE = 'data:image/gif;base64,R0lGODlhAQABAAAAACw=';

const picture = (): HTMLImageElement => {
  const image = screen.getByRole('group', { name: 'Photo' })
    .querySelector('img');

  if (image === null) {
    throw new Error('No picture is drawn.');
  }

  return image;
};

// The crop is hidden until the picture has been measured.
const load = async (cropLabel = 'Crop'): Promise<void> => {
  const image = picture();

  act(() => {
    image.dispatchEvent(new Event('load'));
  });

  await screen.findByRole('slider', { name: cropLabel });
};

const said = (name: string): string | null => {
  return screen.getByRole('slider', { name: 'Crop' })
    .getAttribute(name);
};

const focusCrop = async (): Promise<void> => {
  await userEvent.tab();
};

// A picture of 800 by 400, drawn at half its size. The crop starts as the middle 80% of it.
beforeEach(() => {
  const drawn = new DOMRect(0, 0, 400, 200);

  vi.spyOn(HTMLImageElement.prototype, 'complete', 'get').mockReturnValue(true);
  vi.spyOn(HTMLImageElement.prototype, 'naturalWidth', 'get').mockReturnValue(800);
  vi.spyOn(HTMLImageElement.prototype, 'naturalHeight', 'get').mockReturnValue(400);
  vi.spyOn(Element.prototype, 'getBoundingClientRect').mockReturnValue(drawn);
});

afterEach(() => {
  vi.restoreAllMocks();
});

describe('ImageCropper', () => {
  it('says where the crop is in pixels of the picture, as the arrows move it', async () => {
    const onCropChange = vi.fn();

    render(
      <ImageCropper
        label="Photo"
        src={PICTURE}
        onCropChange={onCropChange}
      />,
    );

    await load();

    const start = said('aria-valuetext');

    await focusCrop();
    await userEvent.keyboard('{ArrowRight}');

    const moved = said('aria-valuetext');

    await userEvent.keyboard('{Alt>}{ArrowDown}{/Alt}');

    const resized = said('aria-valuetext');

    expect(start).toBe('640 by 320 pixels, 80 from the left, 40 from the top');
    expect(moved).toBe('640 by 320 pixels, 82 from the left, 40 from the top');
    expect(resized).toBe('640 by 322 pixels, 82 from the left, 40 from the top');

    const reported = onCropChange.mock.calls.flat();

    expect(reported).toEqual([
      {
        x: 80,
        y: 40,
        width: 640,
        height: 320,
      },
      {
        x: 82,
        y: 40,
        width: 640,
        height: 320,
      },
      {
        x: 82,
        y: 40,
        width: 640,
        height: 322,
      },
    ]);
  });

  it('zooms from the crop and from the slider, which tightens the crop', async () => {
    const onCropChange = vi.fn();

    render(
      <ImageCropper
        label="Photo"
        src={PICTURE}
        onCropChange={onCropChange}
      />,
    );

    await load();

    await focusCrop();
    await userEvent.keyboard('+');
    await screen.findByText('105%');
    await userEvent.tab();
    await userEvent.keyboard('{ArrowRight}');
    await screen.findByText('106%');
    await userEvent.keyboard('{End}');
    await screen.findByText('500%');

    expect(onCropChange).toHaveBeenLastCalledWith({
      x: 336,
      y: 168,
      width: 128,
      height: 64,
    });
  });

  it('starts a new picture afresh', async () => {
    const { rerender } = render(<ImageCropper label="Photo" src={PICTURE} />);

    await load();

    await focusCrop();
    await userEvent.keyboard('+{ArrowRight}');
    await screen.findByText('105%');

    rerender(<ImageCropper label="Photo" src={`${PICTURE}#2`} />);
    await load();

    await screen.findByText('100%');

    const text = said('aria-valuetext');

    expect(text).toBe('640 by 320 pixels, 80 from the left, 40 from the top');
  });

  it('keeps to the shape asked for', async () => {
    const { rerender } = render(
      <ImageCropper
        label="Photo"
        src={PICTURE}
        aspectRatio={1}
      />,
    );

    await load();

    const square = said('aria-valuetext');

    rerender(
      <ImageCropper
        label="Photo"
        src={PICTURE}
        aspectRatio={2}
      />,
    );

    expect(square).toBe('320 by 320 pixels, 240 from the left, 40 from the top');

    await vi.waitFor(() => {
      const wide = said('aria-valuetext');

      expect(wide).toBe('320 by 160 pixels, 240 from the left, 120 from the top');
    });
  });

  it('crops a circle to a square', async () => {
    render(
      <ImageCropper
        label="Photo"
        src={PICTURE}
        cropShape="circle"
      />,
    );

    await load();

    const text = said('aria-valuetext');

    expect(text).toBe('320 by 320 pixels, 240 from the left, 40 from the top');
  });

  it('says it in the words of the owner', async () => {
    render(
      <ImageCropper
        label="Photo"
        src={PICTURE}
        cropLabel="Ausschnitt"
        cropInstructions="Mit den Pfeiltasten verschieben."
        cropValueLabel={({ width, height }) => {
          return `${String(width)} mal ${String(height)}`;
        }}
        zoomLabel="Vergrößerung"
      />,
    );

    await load('Ausschnitt');

    const crop = screen.getByRole('slider', { name: 'Ausschnitt' });
    const zoom = screen.getByRole('slider', { name: 'Vergrößerung' });
    const text = crop.getAttribute('aria-valuetext');
    const description = crop.getAttribute('aria-description');
    const figure = zoom.getAttribute('aria-valuetext');

    expect(text).toBe('640 mal 320');
    expect(description).toBe('Mit den Pfeiltasten verschieben.');
    expect(figure).toBe('100%');
  });

  it('has no zoom to set where there is no room for one', () => {
    render(
      <ImageCropper
        label="Photo"
        src={PICTURE}
        maxZoom={1}
      />,
    );

    const zoom = screen.queryByText('100%');

    expect(zoom).toBeNull();
  });

  it('starts at the smallest zoom allowed', async () => {
    render(
      <ImageCropper
        label="Photo"
        src={PICTURE}
        minZoom={2}
      />,
    );

    await load();

    const text = said('aria-valuetext');

    expect(text).toBe('320 by 160 pixels, 240 from the left, 120 from the top');
  });

  it('hands out the cropped picture as a file', async () => {
    const ref = createRef<ImageCropperHandle>();
    const file = new Blob(['cut'], { type: 'image/jpeg' });
    const toBlob = vi.spyOn(HTMLCanvasElement.prototype, 'toBlob')
      .mockImplementation((done) => {
        done(file);
      });

    const pen = {
      setTransform: vi.fn(),
      transform: vi.fn(),
      translate: vi.fn(),
      rotate: vi.fn(),
      scale: vi.fn(),
      drawImage: vi.fn(),
    };

    Object.assign(HTMLCanvasElement.prototype, {
      getContext: () => {
        return pen;
      },
    });

    render(
      <ImageCropper
        ref={ref}
        label="Photo"
        src={PICTURE}
      />,
    );

    const early = await ref.current?.getCroppedImage();

    await load();

    const cut = await ref.current?.getCroppedImage({
      type: 'image/jpeg',
      quality: 0.8,
    });

    expect(early).toBeNull();
    expect(cut).toBe(file);
    expect(toBlob).toHaveBeenCalledExactlyOnceWith(expect.any(Function), 'image/jpeg', 0.8);
  });

  it('pans the picture from outside the crop', async () => {
    render(<ImageCropper label="Photo" src={PICTURE} />);
    await load();

    await focusCrop();
    await userEvent.keyboard('{Tab}{End}');
    await screen.findByText('500%');

    await userEvent.pointer([
      {
        keys: '[MouseLeft>]',
        target: picture().parentElement ?? document.body,
        coords: {
          x: 10,
          y: 10,
        },
      },
      {
        coords: {
          x: 60,
          y: 10,
        },
      },
      { keys: '[/MouseLeft]' },
    ]);

    const text = said('aria-valuetext');

    expect(text).toBe('128 by 64 pixels, 316 from the left, 168 from the top');
  });

  it.each([
    {
      how: 'at rest',
      keys: '',
      on: 'crop',
      worn: [],
    },
    {
      how: 'zoomed in',
      keys: '+',
      on: 'crop',
      worn: ['pannable'],
    },
    {
      how: 'with the crop in hand',
      keys: '',
      on: 'crop',
      held: true,
      worn: ['held', 'grid'],
    },
    {
      how: 'with the picture in hand',
      keys: '+',
      on: 'viewport',
      held: true,
      worn: [
        'panning',
        'held',
        'grid',
      ],
    },
  ])('looks the part $how', async ({
    keys,
    on,
    held = false,
    worn,
  }) => {
    const { container } = render(<ImageCropper label="Photo" src={PICTURE} />);

    await load();
    await focusCrop();

    if (keys !== '') {
      await userEvent.keyboard(keys);
    }

    const target = container.querySelector(`.burni-image-cropper__${on}`) ?? container;

    if (held) {
      await userEvent.pointer([
        {
          keys: '[MouseLeft>]',
          target,
          coords: { clientX: 5, clientY: 5 },
        },
        { coords: { clientX: 15, clientY: 9 } },
      ]);
    }

    const looks = [
      {
        name: 'pannable',
        on: 'viewport',
        style: imageCropperStyles.pannable,
      },
      {
        name: 'panning',
        on: 'viewport',
        style: imageCropperStyles.panning,
      },
      {
        name: 'held',
        on: 'crop',
        style: imageCropperStyles.held,
      },
      {
        name: 'grid',
        on: 'grid',
        style: imageCropperStyles.gridShown,
      },
    ]
      .filter(({ on: wearer, style }) => {
        const classes = part('', style).className
          .trim()
          .split(' ');
        const element = container.querySelector(`.burni-image-cropper__${wearer}`);

        return classes
          .every((name) => {
            return element?.classList.contains(name);
          });
      })
      .map(({ name }) => {
        return name;
      });

    expect(looks).toEqual(worn);
  });

  it('leaves the crop alone under any but the main button', async () => {
    render(<ImageCropper label="Photo" src={PICTURE} />);
    await load();

    const crop = screen.getByRole('slider', { name: 'Crop' });

    await userEvent.pointer([
      {
        keys: '[MouseRight>]',
        target: crop,
        coords: {
          x: 100,
          y: 100,
        },
      },
      {
        coords: {
          x: 90,
          y: 100,
        },
      },
      { keys: '[/MouseRight]' },
    ]);

    const held = said('aria-valuetext');

    await userEvent.pointer([
      {
        keys: '[MouseLeft>]',
        target: crop,
        coords: {
          x: 100,
          y: 100,
        },
      },
      {
        coords: {
          x: 90,
          y: 100,
        },
      },
      { keys: '[/MouseLeft]' },
    ]);

    const dragged = said('aria-valuetext');

    expect(held).toBe('640 by 320 pixels, 80 from the left, 40 from the top');
    expect(dragged).toBe('640 by 320 pixels, 60 from the left, 40 from the top');
  });
});
