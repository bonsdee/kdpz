package com.kdpocketzone.shop.product;

import java.math.BigDecimal;
import java.time.Instant;

/**
 * What the API returns for a product. Admin-only fields (cost, threshold, active)
 * are left null for customers and dropped from the JSON.
 */
public record ProductDto(
        Long id,
        String name,
        ProductType type,
        String setName,
        String cardNumber,
        String condition,
        String description,
        BigDecimal price,
        BigDecimal marketPrice,
        BigDecimal priceVsMarket,
        int stock,
        boolean inStock,
        boolean lowStock,
        String imageUrl,
        boolean featured,
        Instant createdAt,
        BigDecimal costPrice,
        Integer lowStockThreshold,
        Boolean active
) {
    public static ProductDto forCustomer(Product p) {
        return of(p, false);
    }

    public static ProductDto forAdmin(Product p) {
        return of(p, true);
    }

    private static ProductDto of(Product p, boolean admin) {
        BigDecimal vsMarket = p.getMarketPrice() == null ? null : p.getPrice().subtract(p.getMarketPrice());
        return new ProductDto(
                p.getId(), p.getName(), p.getType(), p.getSetName(), p.getCardNumber(), p.getCondition(),
                p.getDescription(), p.getPrice(), p.getMarketPrice(), vsMarket,
                p.getStock(), p.getStock() > 0, p.isLowStock(), p.getImageUrl(), p.isFeatured(), p.getCreatedAt(),
                admin ? p.getCostPrice() : null,
                admin ? p.getLowStockThreshold() : null,
                admin ? p.isActive() : null);
    }
}
