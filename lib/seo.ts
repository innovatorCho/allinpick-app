import { formatKrw } from "@/lib/format";

/** Fallback when the admin "서비스 이름" is empty. */
export const DEFAULT_SERVICE_NAME = "올인픽";

export interface ProductSeoVars {
  name: string;
  brand: string;
  salePrice: number | null;
  discountRate: number | null;
  lowestPrice: number | null;
  service: string;
}

/**
 * Fills an admin-edited title/description template ("{name} 최저가 {price} | {service}").
 * Unknown placeholders are left as typed; empty values collapse their extra
 * spaces so "{discount}" without a discount doesn't leave a gap.
 */
export function renderProductSeo(template: string, v: ProductSeoVars): string {
  const values: Record<string, string> = {
    name: v.name,
    brand: v.brand,
    price: v.salePrice != null ? formatKrw(v.salePrice) : "",
    discount: v.discountRate ? `${v.discountRate}% 할인` : "",
    lowest: v.lowestPrice != null ? formatKrw(v.lowestPrice) : v.salePrice != null ? formatKrw(v.salePrice) : "",
    service: v.service,
  };
  return template
    .replace(/\{(\w+)\}/g, (m, key: string) => (key in values ? values[key] : m))
    .replace(/[ \t]+/g, " ")
    .replace(/ ([.,)])/g, "$1")
    .replace(/\s*\n\s*/g, " ")
    .trim();
}
