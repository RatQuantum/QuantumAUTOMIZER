interface Props { name: string; alt?: string; first?: boolean; up?: string }

/** A still picture of the lake: the first thing on the screen, and all there is for visitors who prefer stillness. */
export default function View({ name, alt = '', first, up = './' }: Props) {
  const at = (shape: string, type: string) => `${up}view/${name}-${shape}.${type}?v=${__PICTURES__}`;
  return (
    <picture className="view">
      <source media="(min-aspect-ratio: 6/5)" type="image/avif" srcSet={at('wide', 'avif')} />
      <source media="(min-aspect-ratio: 6/5)" type="image/webp" srcSet={at('wide', 'webp')} />
      <source type="image/avif" srcSet={at('tall', 'avif')} />
      <img src={at('tall', 'webp')} alt={alt} width={1080} height={2340} loading={first ? 'eager' : 'lazy'} decoding="async" {...(first ? { fetchpriority: 'high' } : {})} />
    </picture>
  );
}
