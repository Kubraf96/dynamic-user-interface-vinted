import styles from "./Story.module.css";

const fontFamilies = {
  body: "var(--font-family-primary)",
  display: "var(--font-family-display)",
  cooper: "var(--font-family-secondary)",
};

function Picture({ src, crop, fit = "cover" }) {
  if (!crop) return <img className={styles.picture} src={src} alt="" decoding="sync" style={{ objectFit: fit }} />;

  // Figma crop: the visible part of the picture as [width, height, left, top] fractions
  const [width, height, left, top] = crop;
  return (
    <img
      className={styles.picture}
      src={src}
      alt=""
      decoding="sync"
      style={{ width: `${100 / width}%`, height: `${100 / height}%`, left: `${(-left / width) * 100}%`, top: `${(-top / height) * 100}%` }}
    />
  );
}

// Squared-paper lines on the cards, spaced as in Figma
const gridLines = [
  ...Array.from({ length: 19 }, (_, i) => `M${14.84 + i * 16.6957} 0V600`),
  ...Array.from({ length: 33 }, (_, i) => `M0 ${16 + i * 18}H320`),
].join("");

export default function Layer({ layer, animated, style, trim, text, onShare, shareLabel, children }) {
  const [width, height] = layer.size;
  const shared = {
    className: styles.layer,
    "data-animated": animated ? "" : undefined,
    style: { ...style, width, height, filter: layer.filter },
  };

  switch (layer.type) {
    case "path":
      return (
        <svg {...shared} aria-hidden="true">
          <path
            d={layer.d}
            pathLength={trim ? 1 : undefined}
            fill={layer.fill ?? "none"}
            fillRule="evenodd"
            stroke={layer.stroke}
            strokeWidth={layer.strokeWidth}
            strokeLinecap={layer.cap}
            style={trim}
          />
        </svg>
      );

    case "text":
      return (
        <p
          {...shared}
          className={`${styles.layer} ${styles.text}`}
          style={{
            ...shared.style,
            justifyContent: layer.align === "center" ? "center" : "flex-start",
            textAlign: layer.align,
            whiteSpace: layer.nowrap ? "pre" : "pre-line",
            color: layer.color,
            fontFamily: fontFamilies[layer.font],
            fontSize: layer.fontSize,
            fontWeight: layer.weight,
            fontVariationSettings: layer.font === "body" ? undefined : '"SOFT" 0, "WONK" 1',
            letterSpacing: layer.letterSpacing,
            lineHeight: `${layer.lineHeight}px`,
            textShadow: layer.textShadow,
          }}
        >
          <span style={{ maxWidth: layer.nowrap ? "none" : "100%" }}>{text}</span>
        </p>
      );

    case "image":
      return (
        <div {...shared}>
          <div className={styles.imageFrame}>
            {layer.images.map((image) => (
              <Picture key={image.src} {...image} />
            ))}
          </div>
        </div>
      );

    case "share":
      return (
        <div {...shared}>
          <button type="button" className={styles.share} onClick={onShare}>
            <svg width="30" height="30" viewBox="0 0 30 30" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
              <circle cx="15" cy="15" r="14.25" />
              <path d="M15 8v10M15 8l-4 4M15 8l4 4M10 17v4h10v-4" />
            </svg>
            {shareLabel}
          </button>
        </div>
      );

    case "grid":
      return (
        <svg {...shared} aria-hidden="true">
          <path d={gridLines} stroke="#1c4654" strokeOpacity="0.09" />
        </svg>
      );

    default:
      return (
        <div
          {...shared}
          style={{
            ...shared.style,
            background: layer.fill,
            borderRadius: layer.round ? "50%" : layer.radius,
            boxShadow: layer.shadow,
            overflow: layer.clip ? "hidden" : undefined,
            maskImage: layer.mask,
          }}
        >
          {children}
        </div>
      );
  }
}
