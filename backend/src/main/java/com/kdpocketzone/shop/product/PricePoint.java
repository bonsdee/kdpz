package com.kdpocketzone.shop.product;

import jakarta.persistence.*;

import java.math.BigDecimal;
import java.time.LocalDate;

/** One market-price reading for a product on a given day. Powers top movers and price indexes. */
@Entity
@Table(name = "price_points",
        uniqueConstraints = @UniqueConstraint(columnNames = {"product_id", "recorded_on"}))
public class PricePoint {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "product_id")
    private Product product;

    @Column(nullable = false, precision = 12, scale = 2)
    private BigDecimal marketPrice;

    @Column(name = "recorded_on", nullable = false)
    private LocalDate recordedOn;

    protected PricePoint() {}

    public PricePoint(Product product, BigDecimal marketPrice, LocalDate recordedOn) {
        this.product = product;
        this.marketPrice = marketPrice;
        this.recordedOn = recordedOn;
    }

    public Long getId() { return id; }
    public Product getProduct() { return product; }
    public BigDecimal getMarketPrice() { return marketPrice; }
    public void setMarketPrice(BigDecimal marketPrice) { this.marketPrice = marketPrice; }
    public LocalDate getRecordedOn() { return recordedOn; }
}
