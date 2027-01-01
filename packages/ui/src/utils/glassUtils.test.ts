import { uniq } from 'es-toolkit';
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from 'vitest';

import {
  bendGlass,
  glassMap,
  type GlassShape,
} from './glassUtils.ts';

interface Drawing {
  readonly width: number;
  readonly height: number;
  readonly data: Uint8ClampedArray;
}

type Grid = readonly (readonly (number | undefined)[])[];

const CHROME = 'Mozilla/5.0 (Macintosh) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/142.0.0.0 Safari/537.36';
const BEND = /^url\("data:image\/svg\+xml,(.+)#bend"\)$/u;
const SAFARI = 'Mozilla/5.0 (Macintosh) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15';

const rounded = (radius: number): GlassShape['corners'] => {
  const corners: GlassShape['corners'] = [
    radius,
    radius,
    radius,
    radius,
  ];

  return corners;
};

const SQUARE: GlassShape = {
  width: 8,
  height: 8,
  corners: rounded(0),
  bezel: 2,
  curve: 1,
  detail: 1,
};

const context = {
  createImageData: (width: number, height: number): Drawing => {
    const drawing: Drawing = {
      width,
      height,
      data: new Uint8ClampedArray(width * height * 4),
    };

    return drawing;
  },
  putImageData: vi.fn<(drawing: Drawing, left: number, top: number) => void>(),
};

const getContext = vi.fn<(kind: string) => typeof context | null>();

// Happy DOM has no canvas: this one hands back what was put on it, in the order it was put.
const toDataURL = (): string => {
  const [drawing] = context.putImageData.mock.lastCall ?? [];
  const {
    width = 0,
    height = 0,
    data = [],
  } = drawing ?? {};
  const numbers = [
    width,
    height,
    ...data,
  ];

  return `data:,${numbers.join(' ')}`;
};

const drawn = (shape: GlassShape): readonly number[] => {
  const map = glassMap(shape) ?? '';

  return map
    .replace('data:,', '')
    .split(' ')
    .map(Number);
};

const channel = (shape: GlassShape, offset: number): Grid => {
  const [
    width = 0,
    height = 0,
    ...data
  ] = drawn(shape);

  return Array.from({ length: height }, (_, row) => {
    return Array.from({ length: width }, (__, column) => {
      return data[(row * width + column) * 4 + offset];
    });
  });
};

const sideways = (shape: GlassShape): Grid => {
  return channel(shape, 0);
};

const upright = (shape: GlassShape): Grid => {
  return channel(shape, 1);
};

const table = (grid: Grid): readonly string[] => {
  return grid
    .map((row) => {
      return row.join(' ');
    });
};

const quarter = (grid: Grid, right: boolean, bottom: boolean): Grid => {
  return grid
    .slice(bottom ? 4 : 0, bottom ? 8 : 4)
    .map((row) => {
      return row.slice(right ? 4 : 0, right ? 8 : 4);
    });
};

beforeEach(() => {
  getContext
    .mockImplementation((kind) => {
      return kind === '2d' ? context : null;
    });

  Object.defineProperties(HTMLCanvasElement.prototype, {
    getContext: {
      configurable: true,
      value: getContext,
    },
    toDataURL: {
      configurable: true,
      value: toDataURL,
    },
  });
});

afterEach(() => {
  context.putImageData.mockClear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});

describe('glassMap', () => {
  const pane: GlassShape = {
    ...SQUARE,
    width: 6,
    height: 4,
  };

  it('reads from further in near each side, less with every step, and straight through the middle', () => {
    const wide: GlassShape = {
      ...SQUARE,
      width: 10,
      height: 6,
    };
    const [
      ,
      ,
      middleRow,
    ] = table(sideways(wide));
    const middleColumn = upright(wide)
      .map((row) => {
        return row[4];
      })
      .join(' ');

    expect(middleRow).toBe('223 159 128 128 128 128 128 128 96 32');
    expect(middleColumn).toBe('223 159 128 128 96 32');
  });

  it('bends a point one way, up or down where two sides are as near', () => {
    const across = table(sideways(pane));
    const down = table(upright(pane));

    expect(across).toEqual([
      '128 128 128 128 128 128',
      '223 128 128 128 128 32',
      '223 128 128 128 128 32',
      '128 128 128 128 128 128',
    ]);

    expect(down).toEqual([
      '223 223 223 223 223 223',
      '128 159 159 159 159 128',
      '128 96 96 96 96 128',
      '32 32 32 32 32 32',
    ]);
  });

  it('is opaque, and leaves the channel the filter does not read alone', () => {
    const unread = uniq(channel(pane, 2).flat());
    const opacity = uniq(channel(pane, 3).flat());

    expect(unread).toEqual([128]);
    expect(opacity).toEqual([255]);
  });

  it('bends a round corner toward the middle of its circle, and as far as it goes past the curve', () => {
    const round = sideways({
      ...SQUARE,
      corners: rounded(4),
    });
    const corner = table(quarter(round, false, false));

    expect(corner).toEqual([
      '218 202 173 141',
      '231 197 158 134',
      '233 178 133 128',
      '224 162 128 128',
    ]);
  });

  it.each<[string, GlassShape['corners'], boolean, boolean]>([
    [
      'top left',
      [
        4,
        0,
        0,
        0,
      ],
      false,
      false,
    ],
    [
      'top right',
      [
        0,
        4,
        0,
        0,
      ],
      true,
      false,
    ],
    [
      'bottom right',
      [
        0,
        0,
        4,
        0,
      ],
      true,
      true,
    ],
    [
      'bottom left',
      [
        0,
        0,
        0,
        4,
      ],
      false,
      true,
    ],
  ])('rounds the %s corner alone', (_, corners, right, bottom) => {
    const one = sideways({
      ...SQUARE,
      corners,
    });
    const all = sideways({
      ...SQUARE,
      corners: rounded(4),
    });
    const none = sideways(SQUARE);

    [false, true]
      .forEach((onRight) => {
        [false, true]
          .forEach((onBottom) => {
            const same = onRight === right && onBottom === bottom ? all : none;
            const drawnQuarter = quarter(one, onRight, onBottom);
            const expected = quarter(same, onRight, onBottom);

            expect(drawnQuarter).toEqual(expected);
          });
      });
  });

  it('draws the same picture finer', () => {
    const fine: GlassShape = {
      ...SQUARE,
      width: 3,
      height: 2,
      corners: [
        1,
        1,
        0,
        0,
      ],
      bezel: 1,
      detail: 2,
    };
    const large: GlassShape = {
      ...SQUARE,
      width: 6,
      height: 4,
      corners: [
        2,
        2,
        0,
        0,
      ],
    };

    const finePicture = drawn(fine);
    const largePicture = drawn(large);

    expect(finePicture).toEqual(largePicture);
  });

  it('draws a shape once, however often it is asked for', () => {
    const shape: GlassShape = {
      ...SQUARE,
      width: 12,
    };
    const first = glassMap(shape);
    const second = glassMap({ ...shape });

    expect(second).toBe(first);
    expect(context.putImageData).toHaveBeenCalledTimes(1);
  });

  it('sizes its canvas to the detail', () => {
    const create = vi.spyOn(document, 'createElement');

    glassMap({
      ...SQUARE,
      width: 10,
      height: 7,
      detail: 3,
    });

    const [canvas] = create.mock.results;

    expect(canvas?.value).toMatchObject({
      width: 30,
      height: 21,
    });
  });

  it('is nothing where there is no canvas to draw on', () => {
    getContext.mockReturnValue(null);

    const map = glassMap({
      ...SQUARE,
      width: 14,
    });

    expect(map).toBeUndefined();
  });
});

describe('bendGlass', () => {
  const observed = new Map<Element, () => void>();

  const panelOf = (width: number, height: number): HTMLElement => {
    const panel = document.createElement('div');

    vi.spyOn(panel, 'offsetWidth', 'get').mockReturnValue(width);
    vi.spyOn(panel, 'offsetHeight', 'get').mockReturnValue(height);
    panel.style.borderRadius = '0px';
    document.body.append(panel);

    return panel;
  };

  const bendOf = (panel: HTMLElement): string => {
    return panel.style.getPropertyValue('--glass-bend');
  };

  const filterOf = (panel: HTMLElement): Document => {
    const bend = bendOf(panel);
    const [, encoded = ''] = BEND.exec(bend) ?? [];
    const parser = new DOMParser();
    const svg = decodeURIComponent(encoded);

    return parser.parseFromString(svg, 'image/svg+xml');
  };

  const attributesOf = (filter: Document, selector: string): Record<string, string> => {
    const attributes = Array.from(filter.querySelector(selector)?.attributes ?? []);

    const entries = attributes
      .map(({ name, value }): [string, string] => {
        const entry: [string, string] = [name, value];

        return entry;
      });

    return Object.fromEntries(entries);
  };

  beforeEach(() => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(CHROME);

    vi.stubGlobal('ResizeObserver', class {
      readonly #resized: () => void;

      constructor(resized: () => void) {
        this.#resized = resized;
      }

      observe(element: Element): void {
        observed.set(element, this.#resized);
      }

      disconnect(): void {
        observed.clear();
      }
    });
  });

  afterEach(() => {
    observed.clear();
    document.body.replaceChildren();
  });

  it('bends what is behind a panel with a filter of its own size', () => {
    const panel = panelOf(200, 100);

    bendGlass(panel);
    observed.get(panel)?.();

    const filter = filterOf(panel);

    const region = attributesOf(filter, 'svg > filter');
    const image = attributesOf(filter, 'feImage');
    const displacement = attributesOf(filter, 'feDisplacementMap');

    expect(region).toEqual({
      'id': 'bend',
      'x': '0',
      'y': '0',
      'width': '200',
      'height': '100',
      'filterUnits': 'userSpaceOnUse',
      'primitiveUnits': 'userSpaceOnUse',
      'color-interpolation-filters': 'sRGB',
    });

    expect(image).toEqual({
      href: glassMap({
        width: 200,
        height: 100,
        corners: rounded(0),
        bezel: 18,
        curve: 1.6,
        detail: 1,
      }),
      x: '0',
      y: '0',
      width: '200',
      height: '100',
      preserveAspectRatio: 'none',
      result: 'map',
    });

    expect(displacement).toEqual({
      in: 'SourceGraphic',
      in2: 'map',
      scale: '76',
      xChannelSelector: 'R',
      yChannelSelector: 'G',
    });
  });

  it('follows each corner a little rounder, and never past half a small panel', () => {
    const panel = panelOf(40, 18);

    Object.assign(panel.style, {
      borderTopLeftRadius: '4px',
      borderTopRightRadius: '6px',
      borderBottomRightRadius: '2px',
      borderBottomLeftRadius: '50px',
    });

    bendGlass(panel);
    observed.get(panel)?.();

    const filter = filterOf(panel);

    const { href } = attributesOf(filter, 'feImage');
    const { scale } = attributesOf(filter, 'feDisplacementMap');
    const map = glassMap({
      width: 40,
      height: 18,
      corners: [
        5,
        7.5,
        2.5,
        9,
      ],
      bezel: 9,
      curve: 1.6,
      detail: 1,
    });

    expect(href).toBe(map);
    expect(scale).toBe('38');
  });

  it('bends again at the size a panel grows to', () => {
    const panel = panelOf(40, 20);

    bendGlass(panel);
    observed.get(panel)?.();
    vi.spyOn(panel, 'offsetWidth', 'get').mockReturnValue(60);
    observed.get(panel)?.();

    const filter = filterOf(panel);

    const { width } = attributesOf(filter, 'filter');

    expect(width).toBe('60');
  });

  it('keeps the bend it has while the panel is folded to nothing', () => {
    const panel = panelOf(40, 20);

    bendGlass(panel);
    observed.get(panel)?.();

    const bend = bendOf(panel);

    vi.spyOn(panel, 'offsetHeight', 'get').mockReturnValue(0);
    observed.get(panel)?.();

    expect(bend).not.toBe('');
    const left = bendOf(panel);

    expect(left).toBe(bend);
  });

  it('leaves the panel plain where there is no canvas to draw the bend on', () => {
    getContext.mockReturnValue(null);

    const panel = panelOf(44, 22);

    bendGlass(panel);
    observed.get(panel)?.();

    const left = bendOf(panel);

    expect(left).toBe('');
  });

  it('straightens the glass and lets go of the panel', () => {
    const panel = panelOf(40, 20);
    const straighten = bendGlass(panel);

    observed.get(panel)?.();
    straighten();

    const left = bendOf(panel);

    expect(left).toBe('');
    expect(observed.size).toBe(0);
  });

  it('leaves the panel alone in a browser that would drop its blur for it', () => {
    vi.spyOn(navigator, 'userAgent', 'get').mockReturnValue(SAFARI);

    const panel = panelOf(40, 20);
    const straighten = bendGlass(panel);

    expect(observed.size).toBe(0);
    expect(straighten).not.toThrow();
  });
});
