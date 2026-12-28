import { Fragment } from 'react';

interface Props { as?: 'h1' | 'h2'; lines: string[] }

/** Real text for readers and search engines. The landscape draws the same letters again, cut from clear glass. */
export default function Title({ as: Tag = 'h2', lines }: Props) {
  return <Tag className="title">{lines.map((l, i) => <Fragment key={l}>{i > 0 && ' '}<span data-line>{l}</span></Fragment>)}</Tag>;
}
