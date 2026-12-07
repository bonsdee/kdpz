package com.kdpocketzone.shop.market;

import com.kdpocketzone.shop.common.Money;
import com.kdpocketzone.shop.product.PricePoint;
import com.kdpocketzone.shop.product.PricePointRepository;
import com.kdpocketzone.shop.product.Product;
import com.kdpocketzone.shop.product.ProductRepository;
import com.kdpocketzone.shop.product.ProductType;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Turns the market prices you record into "top movers" and two simple price indexes
 * (your 20 most valuable singles, and your 10 most valuable sealed products).
 */
@Service
public class MarketService {

    private final ProductRepository products;
    private final PricePointRepository pricePoints;

    public MarketService(ProductRepository products, PricePointRepository pricePoints) {
        this.products = products;
        this.pricePoints = pricePoints;
    }

    public record MoverDto(Long id, String name, ProductType type, String setName, String cardNumber,
                           String imageUrl, BigDecimal price, BigDecimal marketPrice,
                           BigDecimal changePct, BigDecimal changeAmount) {}

    public record IndexDto(String key, String name, BigDecimal value, BigDecimal changePct,
                           int days, List<BigDecimal> series) {}

    @Transactional(readOnly = true)
    public List<MoverDto> movers(String range, int limit) {
        int days = switch (range == null ? "7D" : range.toUpperCase()) {
            case "1D" -> 1;
            case "30D" -> 30;
            default -> 7;
        };
        LocalDate base = LocalDate.now().minusDays(days);
        List<Product> priced = products.findByActiveTrue().stream()
                .filter(p -> p.getMarketPrice() != null).toList();
        Map<Long, List<PricePoint>> history = history(priced, base.minusDays(7));

        List<MoverDto> result = new ArrayList<>();
        for (Product p : priced) {
            BigDecimal before = priceAt(history.get(p.getId()), base, null);
            BigDecimal pct = Money.pctChange(p.getMarketPrice(), before);
            if (pct == null || pct.signum() == 0) continue;
            result.add(new MoverDto(p.getId(), p.getName(), p.getType(), p.getSetName(), p.getCardNumber(),
                    p.getImageUrl(), p.getPrice(), p.getMarketPrice(), pct, p.getMarketPrice().subtract(before)));
        }
        result.sort(Comparator.comparing((MoverDto m) -> m.changePct().abs()).reversed());
        return result.stream().limit(Math.max(1, Math.min(limit, 50))).toList();
    }

    @Transactional(readOnly = true)
    public List<IndexDto> indexes() {
        List<Product> priced = products.findByActiveTrue().stream()
                .filter(p -> p.getMarketPrice() != null)
                .sorted(Comparator.comparing(Product::getMarketPrice).reversed())
                .toList();
        List<Product> chase = priced.stream().filter(p -> p.getType() == ProductType.SINGLE).limit(20).toList();
        List<Product> sealed = priced.stream()
                .filter(p -> p.getType() == ProductType.PACK || p.getType() == ProductType.BUNDLE).limit(10).toList();
        return List.of(index("chase", "KDPZ Chase 20", chase), index("sealed", "Sealed 10", sealed));
    }

    private IndexDto index(String key, String name, List<Product> members) {
        int days = 30;
        LocalDate today = LocalDate.now();
        Map<Long, List<PricePoint>> history = history(members, today.minusDays(days + 7));
        List<BigDecimal> series = new ArrayList<>();
        for (int d = days; d >= 0; d -= 3) {
            LocalDate date = today.minusDays(d);
            BigDecimal sum = BigDecimal.ZERO;
            for (Product p : members) sum = sum.add(priceAt(history.get(p.getId()), date, p.getMarketPrice()));
            series.add(sum);
        }
        BigDecimal now = members.stream().map(Product::getMarketPrice).reduce(BigDecimal.ZERO, BigDecimal::add);
        series.set(series.size() - 1, now);
        return new IndexDto(key, name, now, Money.pctChange(now, series.get(0)), days, series);
    }

    private Map<Long, List<PricePoint>> history(List<Product> list, LocalDate since) {
        if (list.isEmpty()) return Map.of();
        return pricePoints.findHistory(list.stream().map(Product::getId).toList(), since).stream()
                .collect(Collectors.groupingBy(pp -> pp.getProduct().getId()));
    }

    /** Latest recorded price on or before the date; the earliest one if all are later; else the fallback. */
    private static BigDecimal priceAt(List<PricePoint> points, LocalDate date, BigDecimal fallback) {
        if (points == null || points.isEmpty()) return fallback;
        BigDecimal found = null;
        for (PricePoint pp : points) {
            if (!pp.getRecordedOn().isAfter(date)) found = pp.getMarketPrice();
        }
        return found != null ? found : (fallback == null ? null : points.get(0).getMarketPrice());
    }
}
