package com.kdpocketzone.shop.product;

import java.math.BigDecimal;

/** A product whose price has drifted away from the market, with the price we'd suggest instead. */
public record RepriceSuggestion(
        Long productId,
        String name,
        String setName,
        String condition,
        String imageUrl,
        BigDecimal price,
        BigDecimal marketPrice,
        BigDecimal suggestedPrice,
        BigDecimal diffPct
) {}
