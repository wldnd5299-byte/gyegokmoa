export type CoupangProduct = {
  name: string;
  url: string;
};

const productsByArticle: ReadonlyMap<string, CoupangProduct> = new Map([
  // Record the actual product name and issued Coupang Partners link for each article slug.
]);

export function getArticleProduct(slug: string) {
  const product = productsByArticle.get(slug);
  if (!product?.name.trim()) return undefined;

  try {
    const url = new URL(product.url);
    const allowedHost = url.hostname === "link.coupang.com" || url.hostname === "coupa.ng";
    if (url.protocol === "https:" && allowedHost && !url.username && !url.password && !url.port) {
      return product;
    }
  } catch {
    // Invalid product links use the dynamic banner.
  }
  return undefined;
}
