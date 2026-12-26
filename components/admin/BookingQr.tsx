import { bookingQrMatrix } from "@/lib/bookslot/bookingQr";

export function BookingQr({ url, alt }: { url: string; alt: string }) {
  const { size, dark } = bookingQrMatrix(url);
  return (
    <svg
      role="img"
      aria-label={alt}
      viewBox={`0 0 ${size} ${size}`}
      className="size-full bg-white"
      shapeRendering="crispEdges"
    >
      <rect width={size} height={size} fill="#fff" />
      {dark.flatMap((row, y) =>
        row.flatMap((on, x) =>
          on ? [<rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill="#111" />] : [],
        ),
      )}
    </svg>
  );
}
