package com.kdpocketzone.shop.order;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.time.Instant;
import java.util.List;

/** Request and response shapes for orders. */
public final class OrderDtos {
    private OrderDtos() {}

    public record CheckoutRequest(
            @NotBlank(message = "Enter your name") @Size(max = 120) String customerName,
            @NotBlank(message = "Enter your email") @Email(message = "Enter a valid email") String email,
            @Size(max = 40) String phone,
            @NotBlank(message = "Enter a shipping address") @Size(max = 500) String shippingAddress,
            @Size(max = 1000) String notes,
            @Size(max = 60) String paymentMethod,
            @NotEmpty(message = "Your cart is empty") List<@Valid CheckoutItem> items
    ) {}

    public record CheckoutItem(
            @NotNull Long productId,
            @NotNull @Min(value = 1, message = "Quantity must be at least 1") @Max(99) Integer quantity
    ) {}

    public record StatusUpdate(@NotNull OrderStatus status, String trackingNumber) {}

    public record ItemDto(Long productId, String productName, BigDecimal unitPrice, int quantity, BigDecimal lineTotal) {
        static ItemDto of(OrderItem i) {
            return new ItemDto(i.getProduct().getId(), i.getProductName(), i.getUnitPrice(), i.getQuantity(), i.getLineTotal());
        }
    }

    public record OrderDto(
            Long id,
            String orderNumber,
            String customerName,
            String email,
            String phone,
            String shippingAddress,
            String notes,
            String paymentMethod,
            OrderStatus status,
            BigDecimal subtotal,
            BigDecimal shippingFee,
            BigDecimal total,
            String trackingNumber,
            Instant createdAt,
            int unitCount,
            List<ItemDto> items
    ) {
        public static OrderDto of(CustomerOrder o) {
            return new OrderDto(o.getId(), o.getOrderNumber(), o.getCustomerName(), o.getEmail(), o.getPhone(),
                    o.getShippingAddress(), o.getNotes(), o.getPaymentMethod(), o.getStatus(), o.getSubtotal(),
                    o.getShippingFee(), o.getTotal(), o.getTrackingNumber(), o.getCreatedAt(), o.unitCount(),
                    o.getItems().stream().map(ItemDto::of).toList());
        }
    }
}
