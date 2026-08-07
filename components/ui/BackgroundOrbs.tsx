interface Orb {
  top?: number | string;
  left?: number | string;
  right?: number | string;
  bottom?: number | string;
  size: number;
  color: string;
  opacity: number;
}

/** Blurred decorative color blobs used behind Home/Library/Detail/Empty content. */
export default function BackgroundOrbs({ orbs }: { orbs: Orb[] }) {
  return (
    <>
      {orbs.map((orb, i) => (
        <div
          key={i}
          className="pointer-events-none absolute rounded-full blur-[65px]"
          style={{
            top: orb.top,
            left: orb.left,
            right: orb.right,
            bottom: orb.bottom,
            width: orb.size,
            height: orb.size,
            background: orb.color,
            opacity: orb.opacity,
          }}
        />
      ))}
    </>
  );
}
