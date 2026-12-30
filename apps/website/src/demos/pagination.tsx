import { Pagination } from '@burni-ui/react';
import { useState } from 'react';

// Give it the number of rows, and it works out the pages.
export const Basic = () => {
  const [page, setPage] = useState(2);

  return (
    <Pagination
      label="Runs"
      count={240}
      page={page}
      onPageChange={setPage}
    />
  );
};

// For a narrow space, such as a table’s foot.
export const Compact = () => {
  const [page, setPage] = useState(1);

  return (
    <Pagination
      label="Recent runs"
      compact
      showRange
      count={240}
      page={page}
      onPageChange={setPage}
    />
  );
};

// Pass onPageSizeChange and the reader can choose how many rows to see.
export const PageSize = () => {
  const [page, setPage] = useState(1);
  const [size, setSize] = useState(SMALL);

  const sizes = [
    SMALL,
    MEDIUM,
    LARGE,
  ];

  const resize = (next: number) => {
    setSize(next);
    setPage(1);
  };

  return (
    <Pagination
      label="Members"
      count={86}
      page={page}
      onPageChange={setPage}
      pageSize={size}
      onPageSizeChange={resize}
      pageSizeOptions={sizes}
    />
  );
};

const SMALL = 10;
const MEDIUM = 25;
const LARGE = 50;
const MIDDLE = 6;

// More pages on either side of the current one, without the range.
export const Siblings = () => {
  const [page, setPage] = useState(MIDDLE);
  return (
    <Pagination
      label="Articles"
      count={240}
      siblingCount={2}
      showRange={false}
      page={page}
      onPageChange={setPage}
    />
  );
};
