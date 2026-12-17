import Image from "next/image";

export type GalleryItem =
  | { type: "image"; src: string; alt: string; width: number; height: number; caption?: string }
  | { type: "video"; src: string; poster?: string; caption: string };

/**
 * Screenshots or a video. Empty list → an explicit "coming soon" note.
 * `layout="phone"`: portrait mobile screenshots in a grid instead of full width.
 */
export function Gallery({ items, layout = "wide" }: { items: GalleryItem[]; layout?: "wide" | "phone" }) {
  const phone = layout === "phone";
  if (items.length === 0) {
    return <p className="text-muted">Captures à venir.</p>;
  }
  return (
    <div className={`my-6 grid ${phone ? "grid-cols-2 gap-4 sm:grid-cols-4" : "gap-6"}`}>
      {items.map((item) => (
        <figure key={item.src} className="m-0">
          {item.type === "image" ? (
            <Image
              src={item.src}
              alt={item.alt}
              width={item.width}
              height={item.height}
              sizes={phone ? "(min-width: 640px) 200px, 50vw" : "(min-width: 900px) 820px, 100vw"}
              className="h-auto w-full rounded-card border border-line"
            />
          ) : (
            <video controls preload="metadata" poster={item.poster} className="w-full rounded-card border border-line">
              <source src={item.src} />
            </video>
          )}
          {item.caption ? <figcaption className="mt-2 text-sm text-muted">{item.caption}</figcaption> : null}
        </figure>
      ))}
    </div>
  );
}
