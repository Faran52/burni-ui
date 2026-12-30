import { nameOf, placeOf } from '../utils/routeUtils.ts';

interface GuideHeadingProps {
  readonly guide: string;
  readonly title: string;
}

export const GuideHeading = ({ guide, title }: GuideHeadingProps) => {
  const name = nameOf(title);

  return <h2 id={placeOf('guides', guide, name)}>{title}</h2>;
};
