import {
  Button,
  CodeBlock,
  Material,
} from '@burni-ui/react';
import { type ComponentType, useState } from 'react';

import type { Demo as DemoEntry } from '../generated/demos.ts';

interface DemoProps {
  readonly demo: DemoEntry;
  readonly render: ComponentType;
}

export const Demo = ({ demo, render: Example }: DemoProps) => {
  const [shown, setShown] = useState(false);

  const toggle = () => {
    setShown(!shown);
  };

  return (
    <section
      className="demo"
      id={demo.name}
      aria-labelledby={`${demo.name}-title`}
    >
      <h3 id={`${demo.name}-title`}>{demo.title}</h3>
      {demo.about !== '' && <p>{demo.about}</p>}
      <div className="demo-frame">
        <Material>
          <div className="demo-stage"><Example /></div>
        </Material>
        <div className="demo-bar">
          <Button
            variant="ghost"
            size="sm"
            onClick={toggle}
          >
            {shown ? 'Hide code' : 'Show code'}
          </Button>
        </div>
        {shown && <CodeBlock code={demo.code} language="tsx" />}
      </div>
    </section>
  );
};
