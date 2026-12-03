import { api } from "../../../utils/api";
import type { BallotProduct, OrderResponse } from "../models/ballot.model";

export const ballotService = {
  getProducts(eventId: number) {
    return api<BallotProduct[]>(`/api/events/${eventId}/products`);
  },

  createOrder(items: { productId: number; qty: number }[]) {
    return api<OrderResponse>("/api/orders", {
      method: "POST",
      body: JSON.stringify({ items }),
    });
  },

  payOrder(orderId: number) {
    return api<OrderResponse>(`/api/orders/${orderId}/pay`, {
      method: "POST",
    });
  },

  getMyOrders() {
    return api<OrderResponse[]>("/api/orders");
  },
};