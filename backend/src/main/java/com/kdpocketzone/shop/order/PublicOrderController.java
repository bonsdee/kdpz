package com.kdpocketzone.shop.order;

import com.kdpocketzone.shop.order.OrderDtos.CheckoutRequest;
import com.kdpocketzone.shop.order.OrderDtos.OrderDto;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/orders")
public class PublicOrderController {

    private final OrderService service;

    public PublicOrderController(OrderService service) {
        this.service = service;
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public OrderDto checkout(@Valid @RequestBody CheckoutRequest req) {
        return service.checkout(req);
    }

    @GetMapping("/track")
    public OrderDto track(@RequestParam String number, @RequestParam String email) {
        return service.track(number, email);
    }
}
