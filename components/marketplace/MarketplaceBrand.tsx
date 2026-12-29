import Image from 'next/image';

export function MarketplaceBrand({ size = 'regular' }: { size?: 'compact' | 'regular' }) {
  const imageSize = size === 'compact' ? 40 : 48;
  const wordmarkSize = size === 'compact' ? 'text-xl' : 'text-2xl';

  return (
    <span className="inline-flex items-center gap-2.5">
      <Image
        src="/brand/01_Logo/sulavs-icon-512.png"
        alt="SulavS logo"
        width={imageSize}
        height={imageSize}
        priority
        className="shrink-0 rounded-xl"
      />
      <span aria-hidden="true" className={`${wordmarkSize} font-extrabold tracking-tight text-[#0F2547]`}>
        Sulav<span className="text-[#F05A28]">S</span>
      </span>
    </span>
  );
}
