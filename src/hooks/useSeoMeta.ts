import { useEffect } from "react";

export interface SeoMetaOptions {
  title?: string;
  description?: string;
  canonical?: string;
  robots?: string;
  ogType?: string;
  ogImage?: string;
  keywords?: string;
  jsonLd?: Record<string, unknown> | Array<Record<string, unknown>> | null;
}

const SITE_ORIGIN = "https://skillverse.vn";
const DEFAULT_TITLE =
  "SkillVerse – Nền tảng AI Định hướng & Học tập Nghề nghiệp";
const DEFAULT_DESCRIPTION =
  "SkillVerse – Hệ sinh thái AI định hướng nghề nghiệp cùng Meowl AI, học theo lộ trình cá nhân hóa với Mentor xác thực và tạo CV/Portfolio chỉ 1 click.";
const DEFAULT_KEYWORDS =
  "SkillVerse, định hướng nghề nghiệp AI, lộ trình học AI, khóa học trực tuyến có lộ trình, mentor xác thực, tạo CV bằng AI, portfolio thông minh, học lập trình thực hành";
const DEFAULT_ROBOTS = "index, follow";
const DEFAULT_OG_TYPE = "website";
const DEFAULT_OG_IMAGE = `${SITE_ORIGIN}/images/skillverse.png`;
const DEFAULT_CANONICAL = `${SITE_ORIGIN}/`;

const normalizeCanonical = (canonical?: string): string => {
  if (!canonical) return DEFAULT_CANONICAL;
  if (/^https?:\/\//i.test(canonical)) return canonical;
  const normalizedPath = canonical.startsWith("/") ? canonical : `/${canonical}`;
  return `${SITE_ORIGIN}${normalizedPath}`;
};

const normalizeImage = (image?: string): string => {
  if (!image) return DEFAULT_OG_IMAGE;
  if (/^https?:\/\//i.test(image)) return image;
  const normalizedPath = image.startsWith("/") ? image : `/${image}`;
  return `${SITE_ORIGIN}${normalizedPath}`;
};

const upsertMetaTag = (
  attribute: "name" | "property",
  key: string,
  content: string,
) => {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`,
  );
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
};

const upsertCanonicalLink = (href: string) => {
  let link = document.head.querySelector<HTMLLinkElement>(
    'link[rel="canonical"]',
  );
  if (!link) {
    link = document.createElement("link");
    link.setAttribute("rel", "canonical");
    document.head.appendChild(link);
  }
  link.setAttribute("href", href);
};

const removeDynamicJsonLd = () => {
  document.head
    .querySelectorAll('script[data-seo-jsonld="true"]')
    .forEach((node) => node.remove());
};

const restoreDefaultSeoMeta = () => {
  document.title = DEFAULT_TITLE;
  upsertMetaTag("name", "description", DEFAULT_DESCRIPTION);
  upsertMetaTag("name", "keywords", DEFAULT_KEYWORDS);
  upsertMetaTag("name", "robots", DEFAULT_ROBOTS);
  upsertCanonicalLink(DEFAULT_CANONICAL);

  upsertMetaTag("property", "og:type", DEFAULT_OG_TYPE);
  upsertMetaTag("property", "og:url", DEFAULT_CANONICAL);
  upsertMetaTag("property", "og:title", DEFAULT_TITLE);
  upsertMetaTag("property", "og:description", DEFAULT_DESCRIPTION);
  upsertMetaTag("property", "og:image", DEFAULT_OG_IMAGE);

  upsertMetaTag("name", "twitter:card", "summary_large_image");
  upsertMetaTag("name", "twitter:title", DEFAULT_TITLE);
  upsertMetaTag("name", "twitter:description", DEFAULT_DESCRIPTION);
  upsertMetaTag("name", "twitter:image", DEFAULT_OG_IMAGE);

  removeDynamicJsonLd();
};

export function useSeoMeta(options: SeoMetaOptions) {
  const {
    title,
    description,
    canonical,
    robots,
    ogType,
    ogImage,
    keywords,
    jsonLd,
  } = options;

  const serializedJsonLd = jsonLd
    ? JSON.stringify(jsonLd).replace(/</g, "\\u003c")
    : "";

  useEffect(() => {
    const resolvedTitle = title || DEFAULT_TITLE;
    const resolvedDescription = description || DEFAULT_DESCRIPTION;
    const resolvedCanonical = normalizeCanonical(canonical);
    const resolvedRobots = robots || DEFAULT_ROBOTS;
    const resolvedOgType = ogType || DEFAULT_OG_TYPE;
    const resolvedOgImage = normalizeImage(ogImage);
    const resolvedKeywords = keywords || DEFAULT_KEYWORDS;

    document.title = resolvedTitle;
    upsertMetaTag("name", "description", resolvedDescription);
    upsertMetaTag("name", "keywords", resolvedKeywords);
    upsertMetaTag("name", "robots", resolvedRobots);
    upsertCanonicalLink(resolvedCanonical);

    upsertMetaTag("property", "og:type", resolvedOgType);
    upsertMetaTag("property", "og:url", resolvedCanonical);
    upsertMetaTag("property", "og:title", resolvedTitle);
    upsertMetaTag("property", "og:description", resolvedDescription);
    upsertMetaTag("property", "og:image", resolvedOgImage);

    upsertMetaTag("name", "twitter:card", "summary_large_image");
    upsertMetaTag("name", "twitter:title", resolvedTitle);
    upsertMetaTag("name", "twitter:description", resolvedDescription);
    upsertMetaTag("name", "twitter:image", resolvedOgImage);

    removeDynamicJsonLd();
    if (serializedJsonLd) {
      const script = document.createElement("script");
      script.type = "application/ld+json";
      script.setAttribute("data-seo-jsonld", "true");
      script.textContent = serializedJsonLd;
      document.head.appendChild(script);
    }

    return () => {
      restoreDefaultSeoMeta();
    };
  }, [
    title,
    description,
    canonical,
    robots,
    ogType,
    ogImage,
    keywords,
    serializedJsonLd,
  ]);
}

export default useSeoMeta;
