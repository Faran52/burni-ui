import {
  Button,
  CodeBlock,
  Material,
} from '@burni-ui/react';
import { type ComponentType, useState } from 'react';

import type { Demo as DemoEntry } from '../generated/demos.ts';

interface DemoProps {
  readonly place: string;
  readonly demo: DemoEntry;
  readonly render: ComponentType;
}

export const Demo = ({
  place,
  demo,
  render: Example,
}: DemoProps) => {
  const [shown, setShown] = useState(false);

  const toggle = () => {
    setShown(!shown);
  };

  const control = { 'aria-expanded': shown };

  return (
    <section className="demo" aria-labelledby={place}>
      <h3 id={place}>{demo.title}</h3>
      <p>{demo.about}</p>
      <div className="demo-frame">
        <Material>
          <div className="demo-stage"><Example /></div>
        </Material>
        <div className="demo-bar">
          <Button
            variant="ghost"
            size="sm"
            control={control}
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
