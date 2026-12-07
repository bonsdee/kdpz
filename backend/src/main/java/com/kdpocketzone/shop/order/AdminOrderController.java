package com.kdpocketzone.shop.order;

import com.kdpocketzone.shop.order.OrderDtos.OrderDto;
import com.kdpocketzone.shop.order.OrderDtos.StatusUpdate;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/admin/orders")
public class AdminOrderController {

    private final OrderService service;

    public AdminOrderController(OrderService service) {
        this.service = service;
    }

    @GetMapping
    public List<OrderDto> list(@RequestParam(required = false) OrderStatus status) {
        return service.list(status);
    }

    @GetMapping("/{id}")
    public OrderDto get(@PathVariable Long id) {
        return service.get(id);
    }

    /** Body: {"status": "PAID"} or {"status": "SHIPPED", "trackingNumber": "LBC123"} */
    @PatchMapping("/{id}/status")
    public OrderDto updateStatus(@PathVariable Long id, @Valid @RequestBody StatusUpdate body) {
        return service.updateStatus(id, body.status(), body.trackingNumber());
    }
}
