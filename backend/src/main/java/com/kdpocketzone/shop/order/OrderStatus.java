package com.kdpocketzone.shop.order;

public enum OrderStatus {
    /** Order placed, waiting for the customer's payment to be confirmed. */
    PENDING_PAYMENT,
    PAID,
    PACKING,
    SHIPPED,
    COMPLETED,
    CANCELLED;

    /** Statuses that count as a real sale in the dashboard. */
    public boolean countsAsSale() {
        return this == PAID || this == PACKING || this == SHIPPED || this == COMPLETED;
    }
}
