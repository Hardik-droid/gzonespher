import React, { useMemo, useState, memo } from "react";

/**
 * Production-ready buy links section.
 *
 * Props:
 * - gameTitle?: string
 * - stores?: Array<{
 *     label: string,
 *     href?: string,
 *     icon?: string,
 *     colorClass?: string,
 *     price?: string|number,
 *     priceCurrency?: string // optional (e.g., "USD", "INR")
 *   }>
 * - offers?: Array<{
 *     url: string,
 *     price: number|string,
 *     priceCurrency: string,
 *     availability?: "InStock"|"OutOfStock"|"PreOrder"
 *   }>
 * - aggregate?: number        // optional: average rating (0–10, 0–5, etc.)
 * - ratingCount?: number      // optional: number of ratings for schema
 */
function GameBuyLinks({
  gameTitle = "Game",
  stores,
  offers, // optional: to output JSON-LD for SEO
  aggregate, // optional: if passed, JSON-LD gets AggregateRating
  ratingCount, // optional
}) {
  // Sensible defaults if you don’t pass stores
  const defaultStores = [
    {
      label: "Steam",
      href: "#",
      icon: "/images/steam.svg",
      colorClass: "bg-gray-900 hover:bg-gray-800",
    },
    {
      label: "Epic Games",
      href: "#",
      icon: "/images/epic.svg",
      colorClass: "bg-blue-800 hover:bg-blue-900",
    },
    {
      label: "PlayStation",
      href: "#",
      icon: "/images/playstation.svg",
      colorClass: "bg-blue-700 hover:bg-blue-800",
    },
    {
      label: "Xbox",
      href: "#",
      icon: "/images/xbox.svg",
      colorClass: "bg-green-600 hover:bg-green-700",
    },
    {
      label: "Google Play",
      href: "#",
      icon: "/images/android.svg",
      colorClass: "bg-teal-600 hover:bg-teal-700",
    },
    {
      label: "App Store",
      href: "#",
      icon: "/images/apple.svg",
      colorClass: "bg-gray-500 hover:bg-gray-600",
    },
  ];

  const isHttpUrl = (url) => {
    try {
      const x = new URL(url, window.location.origin);
      return x.protocol === "http:" || x.protocol === "https:";
    } catch {
      return false;
    }
  };

  const list = useMemo(() => {
    const base = Array.isArray(stores) && stores.length ? stores : defaultStores;
    const seen = new Set();
    return base
      .filter((s) => s && s.label && !seen.has(s.label) && seen.add(s.label) === undefined)
      .map((s) => ({
        ...s,
        href: isHttpUrl(s.href) ? s.href : undefined, // Validate URLs before using
      }));
  }, [stores]);

  // Build JSON-LD only if valid offers are provided
  const jsonLd = useMemo(() => {
    const offerNodes = Array.isArray(offers)
      ? offers
          .filter((o) => o && isHttpUrl(o.url) && o.price != null && o.priceCurrency)
          .map((o) => ({
            "@type": "Offer",
            url: o.url,
            price: String(o.price),
            priceCurrency: o.priceCurrency,
            availability: o.availability
              ? `https://schema.org/${o.availability}`
              : "https://schema.org/InStock",
          }))
      : [];

    if (!offerNodes.length) return null;

    const product = {
      "@context": "https://schema.org",
      "@type": "Product",
      name: gameTitle,
      offers: offerNodes,
    };

    // Optional aggregate rating (normalize to /5)
    if (typeof aggregate === "number" && aggregate > 0) {
      const max = aggregate > 5 ? 10 : 5;
      const ratingValue = max === 10 ? (aggregate / 2).toFixed(1) : aggregate.toFixed(1);
      product.aggregateRating = {
        "@type": "AggregateRating",
        ratingValue: String(ratingValue),
        bestRating: "5",
        ratingCount: ratingCount != null ? String(ratingCount) : "1",
      };
    }

    return product;
  }, [offers, gameTitle, aggregate, ratingCount]);

  return (
    <section className="bg-white rounded-2xl shadow p-8" aria-labelledby="buy-links-heading">
      <h2 id="buy-links-heading" className="text-2xl font-bold mb-3 text-gray-900">
        Get the {gameTitle}
      </h2>

      {/* Semantic list of purchase options */}
      <ul className="flex flex-wrap gap-5" role="list">
        {list.map((store, idx) => (
          <li key={`${store.label}-${idx}`}>
            <BuyButton store={store} />
          </li>
        ))}
      </ul>

      {/* Inject JSON-LD for rich results if offers provided */}
      {jsonLd && (
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      )}
    </section>
  );
}

function BuyButton({ store }) {
  const isDisabled = !store.href;
  const base =
    "inline-flex items-center gap-2 px-4 py-2 rounded-lg shadow font-semibold transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-indigo-500";
  const enabled = `${store.colorClass || "bg-gray-900 hover:bg-gray-800"} text-white`;
  const disabled = "bg-gray-200 text-gray-500 cursor-not-allowed";

  return isDisabled ? (
    <span
      className={`${base} ${disabled}`}
      aria-disabled="true"
      title={`${store.label} link unavailable`}
    >
      <StoreIcon src={store.icon} label={store.label} />
      <span className="whitespace-nowrap">{store.label}</span>
      {store.price != null && <PriceTag price={store.price} currency={store.priceCurrency} />}
    </span>
  ) : (
    <a
      href={store.href}
      target="_blank"
      rel="noopener noreferrer"
      className={`${base} ${enabled}`}
      title={`Buy on ${store.label} (opens in new tab)`}
    >
      <StoreIcon src={store.icon} label={store.label} />
      <span className="whitespace-nowrap">{store.label}</span>
      {store.price != null && <PriceTag price={store.price} currency={store.priceCurrency} />}
      <span className="sr-only"> (opens in new tab)</span>
    </a>
  );
}

function StoreIcon({ src, label }) {
  const [ok, setOk] = useState(!!src);

  if (ok) {
    return (
      <img
        src={src}
        alt={`${label} icon`}
        className="w-6 h-6"
        loading="lazy"
        decoding="async"
        width={24}
        height={24}
        onError={() => setOk(false)}
      />
    );
  }

  // Graceful fallback if icon fails/missing
  return (
    <span
      aria-hidden="true"
      className="w-6 h-6 rounded bg-black/20 text-black/60 text-xs grid place-items-center"
    >
      {label?.[0]?.toUpperCase() ?? "?"}
    </span>
  );
}

function PriceTag({ price, currency }) {
  if (typeof price === "number" && currency) {
    try {
      const fmt = new Intl.NumberFormat(undefined, {
        style: "currency",
        currency,
        maximumFractionDigits: 2,
      });
      return (
        <span className="ml-1 inline-flex items-center rounded-full bg-white/20 px-2 py-0.5 text-xs">
          {fmt.format(price)}
        </span>
      );
    } catch {
      // fall through to raw rendering
    }
  }

  return (
    <span className="ml-1 inline-flex items-center rounded-full bg-white/20 px-2 py-0.5 text-xs">
      {String(price)}
      {currency && typeof price !== "number" ? ` ${currency}` : ""}
    </span>
  );
}

export default memo(GameBuyLinks);
