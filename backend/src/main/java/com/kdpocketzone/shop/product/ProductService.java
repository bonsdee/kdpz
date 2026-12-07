package com.kdpocketzone.shop.product;

import com.kdpocketzone.shop.common.ApiException;
import com.kdpocketzone.shop.common.Money;
import com.kdpocketzone.shop.config.AppProperties;
import com.kdpocketzone.shop.order.OrderItemRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.util.Comparator;
import java.util.List;
import java.util.Objects;

@Service
public class ProductService {

    private final ProductRepository products;
    private final PricePointRepository pricePoints;
    private final OrderItemRepository orderItems;
    private final AppProperties props;

    public ProductService(ProductRepository products, PricePointRepository pricePoints,
                          OrderItemRepository orderItems, AppProperties props) {
        this.products = products;
        this.pricePoints = pricePoints;
        this.orderItems = orderItems;
        this.props = props;
    }

    // ---------- Storefront ----------

    @Transactional(readOnly = true)
    public List<ProductDto> listForCustomers(ProductType type, String q, Boolean featured, String sort) {
        return sorted(products.search(true, type, featured, blankToNull(q)), sort)
                .stream().map(ProductDto::forCustomer).toList();
    }

    @Transactional(readOnly = true)
    public ProductDto getForCustomer(Long id) {
        Product p = find(id);
        if (!p.isActive()) throw ApiException.notFound("Product");
        return ProductDto.forCustomer(p);
    }

    // ---------- Admin ----------

    @Transactional(readOnly = true)
    public List<ProductDto> listForAdmin(ProductType type, String q, String sort) {
        return sorted(products.search(false, type, null, blankToNull(q)), sort)
                .stream().map(ProductDto::forAdmin).toList();
    }

    @Transactional(readOnly = true)
    public ProductDto getForAdmin(Long id) {
        return ProductDto.forAdmin(find(id));
    }

    @Transactional
    public ProductDto create(ProductRequest req) {
        Product p = new Product();
        apply(p, req);
        products.save(p);
        if (p.getMarketPrice() != null) upsertPricePoint(p, p.getMarketPrice());
        return ProductDto.forAdmin(p);
    }

    @Transactional
    public ProductDto update(Long id, ProductRequest req) {
        Product p = find(id);
        BigDecimal oldMarket = p.getMarketPrice();
        apply(p, req);
        if (p.getMarketPrice() != null && (oldMarket == null || oldMarket.compareTo(p.getMarketPrice()) != 0)) {
            upsertPricePoint(p, p.getMarketPrice());
        }
        return ProductDto.forAdmin(p);
    }

    /** Deletes a product, or archives it (hides it from the shop) if it already appears in orders. */
    @Transactional
    public boolean delete(Long id) {
        Product p = find(id);
        if (orderItems.existsByProductId(id)) {
            p.setActive(false);
            return false;
        }
        pricePoints.deleteByProductId(id);
        products.delete(p);
        return true;
    }

    @Transactional
    public ProductDto adjustStock(Long id, int delta) {
        Product p = find(id);
        int next = p.getStock() + delta;
        if (next < 0) throw ApiException.badRequest("Stock can't go below zero (currently " + p.getStock() + ")");
        p.setStock(next);
        return ProductDto.forAdmin(p);
    }

    @Transactional
    public ProductDto recordMarketPrice(Long id, BigDecimal marketPrice) {
        if (marketPrice == null || marketPrice.signum() < 0) throw ApiException.badRequest("Enter a valid market price");
        Product p = find(id);
        p.setMarketPrice(marketPrice);
        upsertPricePoint(p, marketPrice);
        return ProductDto.forAdmin(p);
    }

    @Transactional(readOnly = true)
    public List<PricePointDto> history(Long id) {
        find(id);
        return pricePoints.findByProductIdOrderByRecordedOnAsc(id).stream()
                .map(pp -> new PricePointDto(pp.getRecordedOn(), pp.getMarketPrice())).toList();
    }

    // ---------- Repricing ----------

    @Transactional(readOnly = true)
    public List<RepriceSuggestion> repriceSuggestions() {
        BigDecimal threshold = props.pricing().alertThreshold();
        return products.findByActiveTrue().stream()
                .filter(p -> p.getMarketPrice() != null && p.getMarketPrice().signum() > 0)
                .map(p -> {
                    BigDecimal diff = Money.pctChange(p.getPrice(), p.getMarketPrice());
                    BigDecimal suggested = suggestedPrice(p);
                    return new RepriceSuggestion(p.getId(), p.getName(), p.getSetName(), p.getCondition(),
                            p.getImageUrl(), p.getPrice(), p.getMarketPrice(), suggested, diff);
                })
                .filter(s -> s.diffPct() != null
                        && s.diffPct().abs().compareTo(threshold.multiply(BigDecimal.valueOf(100))) >= 0
                        && s.suggestedPrice().compareTo(s.price()) != 0)
                .sorted(Comparator.comparing((RepriceSuggestion s) -> s.diffPct().abs()).reversed())
                .toList();
    }

    @Transactional
    public ProductDto applySuggestedPrice(Long id) {
        Product p = find(id);
        if (p.getMarketPrice() == null) throw ApiException.badRequest("No market price recorded for this product");
        p.setPrice(suggestedPrice(p));
        return ProductDto.forAdmin(p);
    }

    @Transactional
    public int applyAllSuggestedPrices() {
        List<RepriceSuggestion> list = repriceSuggestions();
        list.forEach(s -> find(s.productId()).setPrice(s.suggestedPrice()));
        return list.size();
    }

    private BigDecimal suggestedPrice(Product p) {
        return Money.shelfPrice(p.getMarketPrice().multiply(props.pricing().targetRatio()));
    }

    // ---------- Helpers ----------

    public Product find(Long id) {
        return products.findById(id).orElseThrow(() -> ApiException.notFound("Product"));
    }

    private void upsertPricePoint(Product p, BigDecimal market) {
        LocalDate today = LocalDate.now();
        PricePoint point = pricePoints.findByProductIdAndRecordedOn(p.getId(), today)
                .orElseGet(() -> new PricePoint(p, market, today));
        point.setMarketPrice(market);
        pricePoints.save(point);
    }

    private static void apply(Product p, ProductRequest r) {
        p.setName(r.name().trim());
        p.setType(r.type());
        p.setSetName(blankToNull(r.setName()));
        p.setCardNumber(blankToNull(r.cardNumber()));
        p.setCondition(blankToNull(r.condition()));
        p.setDescription(blankToNull(r.description()));
        p.setPrice(r.price());
        p.setCostPrice(r.costPrice());
        p.setMarketPrice(r.marketPrice());
        p.setStock(r.stock());
        p.setLowStockThreshold(Objects.requireNonNullElse(r.lowStockThreshold(), 3));
        p.setImageUrl(blankToNull(r.imageUrl()));
        p.setFeatured(Boolean.TRUE.equals(r.featured()));
        p.setActive(r.active() == null || r.active());
    }

    private static List<Product> sorted(List<Product> list, String sort) {
        Comparator<Product> c = switch (sort == null ? "newest" : sort) {
            case "price_asc" -> Comparator.comparing(Product::getPrice);
            case "price_desc" -> Comparator.comparing(Product::getPrice).reversed();
            case "name" -> Comparator.comparing(Product::getName, String.CASE_INSENSITIVE_ORDER);
            case "stock" -> Comparator.comparingInt(Product::getStock);
            default -> Comparator.comparing(Product::getCreatedAt, Comparator.nullsLast(Comparator.reverseOrder()));
        };
        return list.stream().sorted(c).toList();
    }

    private static String blankToNull(String s) {
        return s == null || s.isBlank() ? null : s.trim();
    }

    public record PricePointDto(LocalDate date, BigDecimal marketPrice) {}
}
