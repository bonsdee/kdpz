package com.kdpocketzone.shop.config;

import com.kdpocketzone.shop.order.CustomerOrder;
import com.kdpocketzone.shop.order.OrderItem;
import com.kdpocketzone.shop.order.OrderRepository;
import com.kdpocketzone.shop.order.OrderStatus;
import com.kdpocketzone.shop.product.*;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.Random;

/**
 * Fills an EMPTY database with sample products, 30 days of market prices and a few weeks of orders,
 * so the shop and dashboard have something to show. Turn off with SEED_DEMO_DATA=false.
 */
@Component
public class DemoDataSeeder implements CommandLineRunner {

    private static final Logger log = LoggerFactory.getLogger(DemoDataSeeder.class);

    private final AppProperties props;
    private final ProductRepository products;
    private final PricePointRepository pricePoints;
    private final OrderRepository orders;

    public DemoDataSeeder(AppProperties props, ProductRepository products,
                          PricePointRepository pricePoints, OrderRepository orders) {
        this.props = props;
        this.products = products;
        this.pricePoints = pricePoints;
        this.orders = orders;
    }

    @Override
    @Transactional
    public void run(String... args) {
        if (!props.seedDemoData() || products.count() > 0) return;
        log.info("Empty database — adding demo products and orders (set SEED_DEMO_DATA=false to skip).");

        List<Product> list = new ArrayList<>();
        // name, type, set, number, condition, price, cost, market, stock, featured, 30-day trend
        list.add(p("Prismatic Evolutions Booster Pack", ProductType.PACK, "Prismatic Evolutions", null, "Sealed", 350, 260, 340, 24, true, -0.125));
        list.add(p("Surging Sparks Booster Pack", ProductType.PACK, "Surging Sparks", null, "Sealed", 280, 200, 270, 48, false, -0.03));
        list.add(p("Surging Sparks Booster Bundle (6 packs)", ProductType.PACK, "Surging Sparks", null, "Sealed", 1600, 1250, 1580, 2, false, -0.02));
        list.add(p("Prismatic Evolutions Elite Trainer Box", ProductType.PACK, "Prismatic Evolutions", null, "Sealed", 4200, 3300, 4500, 6, false, 0.04));
        list.add(p("Charizard ex — Special Illustration Rare", ProductType.SINGLE, "Obsidian Flames", "223", "Near Mint", 6200, 4800, 7000, 1, true, 0.112));
        list.add(p("Umbreon ex — Special Illustration Rare", ProductType.SINGLE, "Prismatic Evolutions", "161", "Near Mint", 39500, 32000, 43500, 1, true, 0.14));
        list.add(p("Pikachu ex — Ultra Rare", ProductType.SINGLE, "Surging Sparks", "238", "Near Mint", 1350, 800, 1180, 3, true, -0.093));
        list.add(p("Mew ex — Special Illustration Rare", ProductType.SINGLE, "151", "205", "PSA 10", 9200, 7000, 10100, 1, false, 0.065));
        list.add(p("Gengar ex — Special Illustration Rare", ProductType.SINGLE, "Twilight Masquerade", "193", "Near Mint", 3150, 2300, 3100, 2, false, 0.02));
        list.add(p("Starter Rip Bundle — 5 packs + 100 sleeves", ProductType.BUNDLE, null, null, null, 1650, 1250, null, 12, true, 0));
        list.add(p("Holiday Mystery Bundle", ProductType.BUNDLE, null, null, null, 2000, 1400, null, 18, false, 0));
        list.add(p("Perfect-fit sleeves (100)", ProductType.ACCESSORY, null, null, null, 180, 110, null, 6, false, 0));
        list.add(p("Top loaders (25)", ProductType.ACCESSORY, null, null, null, 150, 90, null, 30, false, 0));
        list.get(11).setLowStockThreshold(8);
        list.get(1).setDescription("One sealed booster pack. 10 cards per pack.");
        list.get(9).setDescription("Five assorted sealed booster packs plus 100 perfect-fit sleeves. A great first rip.");
        products.saveAll(list);

        seedPriceHistory(list);
        seedOrders(list);
    }

    private final List<Double> trends = new ArrayList<>();

    private Product p(String name, ProductType type, String set, String number, String condition,
                      int price, int cost, Integer market, int stock, boolean featured, double trend) {
        Product p = new Product();
        p.setName(name);
        p.setType(type);
        p.setSetName(set);
        p.setCardNumber(number);
        p.setCondition(condition);
        p.setPrice(BigDecimal.valueOf(price));
        p.setCostPrice(BigDecimal.valueOf(cost));
        p.setMarketPrice(market == null ? null : BigDecimal.valueOf(market));
        p.setStock(stock);
        p.setFeatured(featured);
        trends.add(trend);
        return p;
    }

    /** 31 daily readings that drift toward today's market price, with a little day-to-day wobble. */
    private void seedPriceHistory(List<Product> list) {
        LocalDate today = LocalDate.now();
        List<PricePoint> points = new ArrayList<>();
        for (int idx = 0; idx < list.size(); idx++) {
            Product p = list.get(idx);
            if (p.getMarketPrice() == null) continue;
            double now = p.getMarketPrice().doubleValue();
            double start = now / (1 + trends.get(idx));
            for (int i = 0; i <= 30; i++) {
                double v = i == 30 ? now : start + (now - start) * i / 30.0 + now * 0.012 * Math.sin(i * 1.3 + idx);
                points.add(new PricePoint(p, BigDecimal.valueOf(v).setScale(2, RoundingMode.HALF_UP), today.minusDays(30 - i)));
            }
        }
        pricePoints.saveAll(points);
    }

    private void seedOrders(List<Product> list) {
        Random rnd = new Random(42);
        String[] names = {"Mika R.", "Paolo D.", "Ana G.", "JM S.", "Carla T.", "Rina V.", "Dex C.", "Lia M.", "Ken A.", "Bea L."};
        String[] pay = {"GCash", "Bank transfer", "Cash on delivery"};
        Instant now = Instant.now();
        List<CustomerOrder> out = new ArrayList<>();
        for (int n = 0; n < 34; n++) {
            int daysAgo = rnd.nextInt(14);
            CustomerOrder o = new CustomerOrder();
            String name = names[rnd.nextInt(names.length)];
            o.setOrderNumber("KDPZ-DEMO-" + String.format("%04d", 1000 + n));
            o.setCustomerName(name);
            o.setEmail(name.toLowerCase().replace(" ", "").replace(".", "") + "@example.com");
            o.setShippingAddress("Sample address, Quezon City");
            o.setPaymentMethod(pay[rnd.nextInt(pay.length)]);
            o.setCreatedAt(now.minus(daysAgo, ChronoUnit.DAYS).minus(rnd.nextInt(600), ChronoUnit.MINUTES));

            int lines = 1 + rnd.nextInt(2);
            BigDecimal subtotal = BigDecimal.ZERO;
            for (int l = 0; l < lines; l++) {
                Product p = pick(list, rnd);
                int qty = p.getType() == ProductType.SINGLE ? 1 : 1 + rnd.nextInt(4);
                OrderItem item = new OrderItem(p, qty);
                o.addItem(item);
                subtotal = subtotal.add(item.getLineTotal());
            }
            o.setSubtotal(subtotal);
            o.setTotal(subtotal);
            o.setStatus(daysAgo >= 5 ? (rnd.nextInt(10) == 0 ? OrderStatus.CANCELLED : OrderStatus.COMPLETED)
                    : daysAgo >= 2 ? OrderStatus.SHIPPED
                    : switch (rnd.nextInt(3)) {
                        case 0 -> OrderStatus.PENDING_PAYMENT;
                        case 1 -> OrderStatus.PAID;
                        default -> OrderStatus.PACKING;
                    });
            out.add(o);
        }
        orders.saveAll(out);
    }

    /** Packs sell far more often than chase singles. */
    private static Product pick(List<Product> list, Random rnd) {
        int r = rnd.nextInt(100);
        if (r < 40) return list.get(rnd.nextInt(2));          // booster packs
        if (r < 60) return list.get(9 + rnd.nextInt(2));      // bundles
        if (r < 72) return list.get(11 + rnd.nextInt(2));     // accessories
        if (r < 82) return list.get(2 + rnd.nextInt(2));      // booster bundle / ETB
        int[] singles = {6, 8, 4, 7, 6, 8};
        return list.get(singles[rnd.nextInt(singles.length)]);
    }
}
