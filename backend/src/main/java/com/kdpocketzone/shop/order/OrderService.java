package com.kdpocketzone.shop.order;

import com.kdpocketzone.shop.common.ApiException;
import com.kdpocketzone.shop.common.Money;
import com.kdpocketzone.shop.config.AppProperties;
import com.kdpocketzone.shop.order.OrderDtos.CheckoutItem;
import com.kdpocketzone.shop.order.OrderDtos.CheckoutRequest;
import com.kdpocketzone.shop.order.OrderDtos.OrderDto;
import com.kdpocketzone.shop.product.Product;
import com.kdpocketzone.shop.product.ProductRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.security.SecureRandom;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class OrderService {

    private static final String CODE_CHARS = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    private static final SecureRandom RANDOM = new SecureRandom();

    private final OrderRepository orders;
    private final ProductRepository products;
    private final AppProperties props;

    public OrderService(OrderRepository orders, ProductRepository products, AppProperties props) {
        this.orders = orders;
        this.products = products;
        this.props = props;
    }

    /** Places an order and takes the items out of stock. Payment is confirmed later by the admin. */
    @Transactional
    public OrderDto checkout(CheckoutRequest req) {
        // Merge duplicate lines for the same product.
        Map<Long, Integer> wanted = new LinkedHashMap<>();
        for (CheckoutItem item : req.items()) {
            wanted.merge(item.productId(), item.quantity(), Integer::sum);
        }

        CustomerOrder order = new CustomerOrder();
        order.setOrderNumber(newOrderNumber());
        order.setCustomerName(req.customerName().trim());
        order.setEmail(req.email().trim().toLowerCase());
        order.setPhone(req.phone());
        order.setShippingAddress(req.shippingAddress());
        order.setNotes(req.notes());
        order.setPaymentMethod(req.paymentMethod());

        BigDecimal subtotal = BigDecimal.ZERO;
        for (Map.Entry<Long, Integer> e : wanted.entrySet()) {
            Product p = products.findById(e.getKey())
                    .filter(Product::isActive)
                    .orElseThrow(() -> ApiException.badRequest("One of the items is no longer available"));
            int qty = e.getValue();
            if (p.getStock() < qty) {
                throw ApiException.conflict(p.getStock() == 0
                        ? p.getName() + " just sold out"
                        : "Only " + p.getStock() + " left of " + p.getName());
            }
            p.setStock(p.getStock() - qty);
            OrderItem item = new OrderItem(p, qty);
            order.addItem(item);
            subtotal = subtotal.add(item.getLineTotal());
        }

        BigDecimal shipping = shippingFor(subtotal);
        order.setSubtotal(subtotal);
        order.setShippingFee(shipping);
        order.setTotal(subtotal.add(shipping));
        orders.save(order);
        return OrderDto.of(order);
    }

    /** Lets a customer look up their own order with the order number and the email they used. */
    @Transactional(readOnly = true)
    public OrderDto track(String orderNumber, String email) {
        CustomerOrder o = orders.findByOrderNumber(orderNumber == null ? "" : orderNumber.trim().toUpperCase())
                .filter(x -> email != null && x.getEmail().equalsIgnoreCase(email.trim()))
                .orElseThrow(() -> ApiException.notFound("Order"));
        return OrderDto.of(o);
    }

    @Transactional(readOnly = true)
    public List<OrderDto> list(OrderStatus status) {
        List<CustomerOrder> list = status == null
                ? orders.findAllByOrderByCreatedAtDesc()
                : orders.findByStatusOrderByCreatedAtDesc(status);
        return list.stream().map(OrderDto::of).toList();
    }

    @Transactional(readOnly = true)
    public OrderDto get(Long id) {
        return OrderDto.of(find(id));
    }

    /** Moves an order along. Cancelling puts the items back in stock. */
    @Transactional
    public OrderDto updateStatus(Long id, OrderStatus next, String trackingNumber) {
        CustomerOrder o = find(id);
        if (o.getStatus() == OrderStatus.CANCELLED && next != OrderStatus.CANCELLED) {
            throw ApiException.badRequest("This order was cancelled and its stock released. Create a new order instead.");
        }
        if (next == OrderStatus.CANCELLED && o.getStatus() != OrderStatus.CANCELLED) {
            o.getItems().forEach(i -> i.getProduct().setStock(i.getProduct().getStock() + i.getQuantity()));
        }
        o.setStatus(next);
        if (trackingNumber != null && !trackingNumber.isBlank()) o.setTrackingNumber(trackingNumber.trim());
        return OrderDto.of(o);
    }

    private CustomerOrder find(Long id) {
        return orders.findById(id).orElseThrow(() -> ApiException.notFound("Order"));
    }

    private BigDecimal shippingFor(BigDecimal subtotal) {
        BigDecimal fee = Money.nz(props.shipping().flatFee());
        BigDecimal freeOver = Money.nz(props.shipping().freeOver());
        if (freeOver.signum() > 0 && subtotal.compareTo(freeOver) >= 0) return BigDecimal.ZERO;
        return fee;
    }

    private String newOrderNumber() {
        String date = LocalDate.now().format(DateTimeFormatter.ofPattern("yyMMdd"));
        String number;
        do {
            StringBuilder code = new StringBuilder();
            for (int i = 0; i < 4; i++) code.append(CODE_CHARS.charAt(RANDOM.nextInt(CODE_CHARS.length())));
            number = "KDPZ-" + date + "-" + code;
        } while (orders.existsByOrderNumber(number));
        return number;
    }
}
