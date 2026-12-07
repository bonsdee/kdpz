package com.kdpocketzone.shop.product;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/** Admin: add, edit, restock and reprice products. Requires the admin login. */
@RestController
@RequestMapping("/api/admin/products")
public class AdminProductController {

    private final ProductService service;

    public AdminProductController(ProductService service) {
        this.service = service;
    }

    @GetMapping
    public List<ProductDto> list(@RequestParam(required = false) ProductType type,
                                 @RequestParam(required = false) String q,
                                 @RequestParam(required = false, defaultValue = "newest") String sort) {
        return service.listForAdmin(type, q, sort);
    }

    @GetMapping("/{id}")
    public ProductDto get(@PathVariable Long id) {
        return service.getForAdmin(id);
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public ProductDto create(@Valid @RequestBody ProductRequest req) {
        return service.create(req);
    }

    @PutMapping("/{id}")
    public ProductDto update(@PathVariable Long id, @Valid @RequestBody ProductRequest req) {
        return service.update(id, req);
    }

    @DeleteMapping("/{id}")
    public Map<String, Object> delete(@PathVariable Long id) {
        boolean deleted = service.delete(id);
        return Map.of("deleted", deleted, "archived", !deleted);
    }

    /** Body: {"delta": 5} to add stock, {"delta": -1} to remove. */
    @PatchMapping("/{id}/stock")
    public ProductDto adjustStock(@PathVariable Long id, @RequestBody Map<String, Integer> body) {
        return service.adjustStock(id, body.getOrDefault("delta", 0));
    }

    /** Body: {"marketPrice": 6800}. Records today's market price and keeps history. */
    @PostMapping("/{id}/market-price")
    public ProductDto recordMarketPrice(@PathVariable Long id, @RequestBody Map<String, BigDecimal> body) {
        return service.recordMarketPrice(id, body.get("marketPrice"));
    }

    @GetMapping("/{id}/price-history")
    public List<ProductService.PricePointDto> history(@PathVariable Long id) {
        return service.history(id);
    }

    @GetMapping("/reprice-suggestions")
    public List<RepriceSuggestion> suggestions() {
        return service.repriceSuggestions();
    }

    @PostMapping("/{id}/apply-suggested-price")
    public ProductDto applySuggested(@PathVariable Long id) {
        return service.applySuggestedPrice(id);
    }

    @PostMapping("/apply-suggested-prices")
    public Map<String, Integer> applyAll() {
        return Map.of("updated", service.applyAllSuggestedPrices());
    }
}
