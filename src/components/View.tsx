interface Props { name: string; first?: boolean; up?: string }

/** A still picture of a place: the first thing on the screen, and all there is on devices without 3D. */
export default function View({ name, first, up = './' }: Props) {
  return (
    <picture className={`view ${name}`}>
      <source media="(max-aspect-ratio: 95/100)" srcSet={`${up}view/${name}-tall.webp`} />
      <img src={`${up}view/${name}-wide.webp`} alt="" width={1600} height={844} loading={first ? 'eager' : 'lazy'} decoding="async" {...(first ? { fetchpriority: 'high' } : {})} />
    </picture>
  );
}
