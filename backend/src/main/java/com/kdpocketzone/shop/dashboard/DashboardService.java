package com.kdpocketzone.shop.dashboard;

import com.kdpocketzone.shop.common.Money;
import com.kdpocketzone.shop.config.AppProperties;
import com.kdpocketzone.shop.dashboard.DashboardSummary.DayRevenue;
import com.kdpocketzone.shop.dashboard.DashboardSummary.TopSeller;
import com.kdpocketzone.shop.order.CustomerOrder;
import com.kdpocketzone.shop.order.OrderDtos.OrderDto;
import com.kdpocketzone.shop.order.OrderItem;
import com.kdpocketzone.shop.order.OrderRepository;
import com.kdpocketzone.shop.order.OrderStatus;
import com.kdpocketzone.shop.product.Product;
import com.kdpocketzone.shop.product.ProductDto;
import com.kdpocketzone.shop.product.ProductRepository;
import com.kdpocketzone.shop.product.ProductService;
import com.kdpocketzone.shop.product.RepriceSuggestion;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.*;

@Service
public class DashboardService {

    private final OrderRepository orders;
    private final ProductRepository products;
    private final ProductService productService;
    private final ZoneId zone;

    public DashboardService(OrderRepository orders, ProductRepository products,
                            ProductService productService, AppProperties props) {
        this.orders = orders;
        this.products = products;
        this.productService = productService;
        this.zone = ZoneId.of(props.timezone() == null ? "Asia/Manila" : props.timezone());
    }

    @Transactional(readOnly = true)
    public DashboardSummary summary(int requestedDays) {
        int days = Math.max(1, Math.min(requestedDays, 90));
        LocalDate today = LocalDate.now(zone);
        LocalDate firstDay = today.minusDays(days - 1L);
        Instant start = firstDay.atStartOfDay(zone).toInstant();
        Instant prevStart = firstDay.minusDays(days).atStartOfDay(zone).toInstant();

        List<CustomerOrder> window = orders.findByCreatedAtGreaterThanEqualOrderByCreatedAtAsc(prevStart);
        List<CustomerOrder> current = new ArrayList<>();
        List<CustomerOrder> previous = new ArrayList<>();
        for (CustomerOrder o : window) {
            if (!o.getStatus().countsAsSale()) continue;
            (o.getCreatedAt().isBefore(start) ? previous : current).add(o);
        }

        BigDecimal revenue = sum(current);
        BigDecimal prevRevenue = sum(previous);
        long units = current.stream().mapToLong(CustomerOrder::unitCount).sum();
        BigDecimal avg = current.isEmpty() ? BigDecimal.ZERO
                : revenue.divide(BigDecimal.valueOf(current.size()), 2, RoundingMode.HALF_UP);

        // Margin only over items where you entered a cost price.
        BigDecimal soldWithCost = BigDecimal.ZERO, cost = BigDecimal.ZERO;
        Map<String, long[]> unitsByProduct = new HashMap<>();
        Map<String, BigDecimal> revenueByProduct = new HashMap<>();
        for (CustomerOrder o : current) {
            for (OrderItem i : o.getItems()) {
                if (i.getUnitCost() != null) {
                    soldWithCost = soldWithCost.add(i.getLineTotal());
                    cost = cost.add(i.getUnitCost().multiply(BigDecimal.valueOf(i.getQuantity())));
                }
                unitsByProduct.computeIfAbsent(i.getProductName(), k -> new long[1])[0] += i.getQuantity();
                revenueByProduct.merge(i.getProductName(), i.getLineTotal(), BigDecimal::add);
            }
        }
        BigDecimal margin = soldWithCost.signum() == 0 ? null
                : soldWithCost.subtract(cost).multiply(BigDecimal.valueOf(100)).divide(soldWithCost, 1, RoundingMode.HALF_UP);

        // Revenue per day.
        Map<LocalDate, BigDecimal> perDay = new TreeMap<>();
        Map<LocalDate, Long> ordersPerDay = new HashMap<>();
        for (int d = 0; d < days; d++) perDay.put(firstDay.plusDays(d), BigDecimal.ZERO);
        for (CustomerOrder o : current) {
            LocalDate day = o.getCreatedAt().atZone(zone).toLocalDate();
            perDay.merge(day, o.getTotal(), BigDecimal::add);
            ordersPerDay.merge(day, 1L, Long::sum);
        }
        List<DayRevenue> daily = perDay.entrySet().stream()
                .map(e -> new DayRevenue(e.getKey(), e.getValue(), ordersPerDay.getOrDefault(e.getKey(), 0L)))
                .toList();

        List<TopSeller> topSellers = unitsByProduct.entrySet().stream()
                .map(e -> new TopSeller(e.getKey(), e.getValue()[0], revenueByProduct.get(e.getKey())))
                .sorted(Comparator.comparing(TopSeller::revenue).reversed())
                .limit(5).toList();

        // Inventory.
        List<Product> active = products.findByActiveTrue();
        BigDecimal invValue = BigDecimal.ZERO, invMarket = BigDecimal.ZERO;
        for (Product p : active) {
            BigDecimal qty = BigDecimal.valueOf(p.getStock());
            invValue = invValue.add(p.getPrice().multiply(qty));
            invMarket = invMarket.add((p.getMarketPrice() != null ? p.getMarketPrice() : p.getPrice()).multiply(qty));
        }
        List<ProductDto> lowStock = active.stream().filter(Product::isLowStock)
                .sorted(Comparator.comparingInt(Product::getStock)).limit(8)
                .map(ProductDto::forAdmin).toList();

        List<OrderDto> recent = orders.findTop8ByOrderByCreatedAtDesc().stream().map(OrderDto::of).toList();
        List<RepriceSuggestion> reprice = productService.repriceSuggestions();

        return new DashboardSummary(
                days, revenue, Money.pctChange(revenue, prevRevenue),
                current.size(), current.size() - (long) previous.size(), units, avg, margin,
                invValue, invMarket,
                orders.countByStatus(OrderStatus.PAID) + orders.countByStatus(OrderStatus.PACKING),
                orders.countByStatus(OrderStatus.PENDING_PAYMENT),
                daily, topSellers, recent, lowStock,
                reprice.stream().limit(8).toList(), reprice.size());
    }

    private static BigDecimal sum(List<CustomerOrder> list) {
        return list.stream().map(CustomerOrder::getTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
    }
}
