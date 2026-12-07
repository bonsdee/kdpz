package com.kdpocketzone.shop.product;

import jakarta.validation.constraints.*;

import java.math.BigDecimal;

/** Body for creating or updating a product from the admin. */
public record ProductRequest(
        @NotBlank(message = "Name is required") @Size(max = 200) String name,
        @NotNull(message = "Pick a type") ProductType type,
        @Size(max = 120) String setName,
        @Size(max = 40) String cardNumber,
        @Size(max = 60) String condition,
        @Size(max = 2000) String description,
        @NotNull(message = "Price is required") @DecimalMin(value = "0.00", message = "Price can't be negative") BigDecimal price,
        @DecimalMin(value = "0.00", message = "Cost can't be negative") BigDecimal costPrice,
        @DecimalMin(value = "0.00", message = "Market price can't be negative") BigDecimal marketPrice,
        @NotNull(message = "Stock is required") @Min(value = 0, message = "Stock can't be negative") Integer stock,
        @Min(value = 0) Integer lowStockThreshold,
        @Size(max = 500) String imageUrl,
        Boolean featured,
        Boolean active
) {}
