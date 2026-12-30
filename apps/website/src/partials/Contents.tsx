import { TableOfContents, type TableOfContentsItem } from '@burni-ui/react';

interface ContentsProps {
  readonly items: readonly TableOfContentsItem[];
}

export const Contents = ({ items }: ContentsProps) => {
  return (
    <div className="contents">
      <TableOfContents
        label="Contents"
        items={items}
        rootMargin="-80px 0px -70% 0px"
      />
    </div>
  );
};
