import { Part, Seller } from "../types";

export function isApprovedSeller(sellers: Seller[], sellerId: string) {
  return sellers.some((seller) => seller.id === sellerId && seller.approved);
}

export function getPublicParts(parts: Part[], sellers: Seller[]) {
  return parts.filter((part) => part.visible && isApprovedSeller(sellers, part.sellerId));
}
