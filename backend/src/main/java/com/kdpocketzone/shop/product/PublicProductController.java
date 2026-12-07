package com.kdpocketzone.shop.product;

import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Storefront: anyone can browse active products. */
@RestController
@RequestMapping("/api/products")
public class PublicProductController {

    private final ProductService service;

    public PublicProductController(ProductService service) {
        this.service = service;
    }

    @GetMapping
    public List<ProductDto> list(@RequestParam(required = false) ProductType type,
                                 @RequestParam(required = false) String q,
                                 @RequestParam(required = false) Boolean featured,
                                 @RequestParam(required = false, defaultValue = "newest") String sort) {
        return service.listForCustomers(type, q, featured, sort);
    }

    @GetMapping("/{id}")
    public ProductDto get(@PathVariable Long id) {
        return service.getForCustomer(id);
    }
}
