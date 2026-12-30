import { Material } from '@burni-ui/react';
import {
  type ComponentType,
  type FC,
  useEffect,
  useRef,
  useState,
} from 'react';

import { demos } from '../generated/demos.ts';
import { demoOf } from '../utils/demoUtils.ts';

import { isSketched, Sketch } from './Sketch.tsx';

interface PreviewProps {
  readonly slug: string;
}

interface ExampleProps {
  readonly render: ComponentType;
}

// Far enough ahead that a tile is drawn before it is scrolled to.
const AHEAD = { rootMargin: '600px' };

const Example: FC<ExampleProps> = ({ render: Drawn }) => {
  return <Material><div className="preview-example"><Drawn /></div></Material>;
};

// The first example of a component, to look at: it cannot be reached, by hand or by a reader.
export const Preview: FC<PreviewProps> = ({ slug }) => {
  const boxRef = useRef<HTMLDivElement>(null);
  const [near, setNear] = useState(false);
  const render = demoOf(slug, demos[slug]?.[0]?.name);

  useEffect(() => {
    const box = boxRef.current;

    if (box === null) {
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      const arrived = entries
        .some((entry) => {
          return entry.isIntersecting;
        });

      if (arrived) {
        setNear(true);
        observer.disconnect();
      }
    }, AHEAD);

    observer.observe(box);

    return () => {
      observer.disconnect();
    };
  }, []);

  const sketched = isSketched(slug);

  return (
    <div
      ref={boxRef}
      className="preview"
      data-slug={slug}
      aria-hidden="true"
      inert
    >
      {sketched && <Sketch kind={slug} />}
      {near && !sketched && render !== undefined && <Example render={render} />}
    </div>
  );
};
