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

export function calculateDeliveryCharge(subtotal: number): number | null {
  if (!Number.isFinite(subtotal) || subtotal < 0) return null;
  if (subtotal < 500) return 20;
  if (subtotal < 1000) return 25;
  return 30;
}
