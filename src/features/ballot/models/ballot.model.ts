export interface BallotProduct {
  id: number;
  eventId: number;
  name: string;
  price: number;
  ballotQty: number;
}

export interface OrderResponse {
  id: number;
  eventId: number;
  status: string;
  totalPrice: number;
  createdAt: string;
  paidAt: string | null;
  items: {
    productId: number;
    productName: string;
    qty: number;
    unitPrice: number;
  }[];
  tokens: {
    code: string;
    eventId: number;
    eventTitle: string;
    isUsed: boolean;
    usedAt: string | null;
  }[];
}