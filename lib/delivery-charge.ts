export function getCustomerProductPrice(
  regularPrice: unknown,
  salePrice: unknown,
): number | null {
  if (
    salePrice !== null &&
    salePrice !== undefined &&
    salePrice !== "" &&
    Number.isFinite(Number(salePrice)) &&
    Number(salePrice) > 0
  ) {
    return Number(salePrice);
  }

  const regular = Number(regularPrice);
  return Number.isFinite(regular) && regular >= 0 ? regular : null;
}

export function calculateDeliveryCharge(price: number): number | null {
  if (!Number.isFinite(price) || price < 0) return null;
  if (price < 500) return 20;
  if (price < 1000) return 25;
  return 30;
}
