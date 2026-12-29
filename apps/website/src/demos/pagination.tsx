import { Pagination } from '@burni-ui/react';
import { useState } from 'react';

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
