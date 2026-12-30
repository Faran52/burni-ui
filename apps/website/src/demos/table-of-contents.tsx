import { ScrollArea, TableOfContents } from '@burni-ui/react';
import { useRef } from 'react';

const STEEP = {
  value: 'tea-steep',
  label: 'Steeping',
  depth: 2,
};

const GREEN = {
  value: 'tea-green',
  label: 'Green',
  depth: 3,
};

const BLACK = {
  value: 'tea-black',
  label: 'Black',
  depth: 3,
};

const STORE = {
  value: 'tea-store',
  label: 'Storing',
  depth: 2,
};

const TEA = [
  STEEP,
  GREEN,
  BLACK,
  STORE,
];

const SIDE_BY_SIDE = {
  display: 'grid',
  gridTemplateColumns: '9rem minmax(0, 1fr)',
  gap: 24,
};

const SECTION = { minHeight: 180 };
const NARROW = { width: 200 };
const BELOW = { scrollMarginTop: 64 };

// Give it the headings by id, and the box they scroll in. Without a box it follows the page.
export const Basic = () => {
  const boxRef = useRef<HTMLDivElement>(null);

  return (
    <div style={SIDE_BY_SIDE}>
      <TableOfContents
        items={TEA}
        scrollEl={() => {
          return boxRef.current;
        }}
      />
      <ScrollArea
        label="Article"
        maxHeight="14rem"
        viewportRef={boxRef}
      >
        {TEA
          .map((item) => {
            return (
              <section key={item.value} style={SECTION}>
                <h4 id={item.value}>{item.label}</h4>
                <p>Warm the pot, add the leaves, and pour the water over them.</p>
              </section>
            );
          })}
      </ScrollArea>
    </div>
  );
};

const RELEASE = {
  value: 'release-notes',
  label: 'Release notes',
  depth: 2,
};

const FIXES = {
  value: 'release-fixes',
  label: 'Fixes that change how a saved session is opened again',
  depth: 3,
};

const NOTES = [RELEASE, FIXES];

// The label is drawn as the title and names the links. A long heading wraps.
export const Label = () => {
  return (
    <>
      <div style={NARROW}>
        <TableOfContents label="In this release" items={NOTES} />
      </div>
      <h4 id="release-notes">Release notes</h4>
      <h5 id="release-fixes">Fixes</h5>
    </>
  );
};

const FAR = {
  value: 'far-heading',
  label: 'Under a fixed header',
  depth: 2,
};

const UNDER = [FAR];

// Under a fixed header, give the headings a scroll margin and start the band below it.
export const FixedHeader = () => {
  return (
    <>
      <TableOfContents
        label="Below the header"
        items={UNDER}
        rootMargin="-64px 0px -75% 0px"
      />
      <h4 id="far-heading" style={BELOW}>Under a fixed header</h4>
    </>
  );
};
