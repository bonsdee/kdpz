package com.kdpocketzone.shop.config;

import org.springframework.boot.context.properties.ConfigurationProperties;

import java.math.BigDecimal;
import java.util.List;

@ConfigurationProperties(prefix = "app")
public record AppProperties(
        Admin admin,
        Cors cors,
        String uploadDir,
        boolean seedDemoData,
        String timezone,
        Shipping shipping,
        Pricing pricing
) {
    public record Admin(String username, String password) {}

    public record Cors(List<String> allowedOrigins) {}

    public record Shipping(BigDecimal flatFee, BigDecimal freeOver) {}

    public record Pricing(BigDecimal targetRatio, BigDecimal alertThreshold) {}
}
