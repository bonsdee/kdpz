package com.kdpocketzone.shop.order;

import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface OrderRepository extends JpaRepository<CustomerOrder, Long> {

    @EntityGraph(attributePaths = "items")
    List<CustomerOrder> findAllByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = "items")
    List<CustomerOrder> findByStatusOrderByCreatedAtDesc(OrderStatus status);

    @EntityGraph(attributePaths = "items")
    List<CustomerOrder> findByCreatedAtGreaterThanEqualOrderByCreatedAtAsc(Instant since);

    @EntityGraph(attributePaths = "items")
    Optional<CustomerOrder> findByOrderNumber(String orderNumber);

    // No entity graph here: fetching a collection with a limit would make Hibernate load every order.
    List<CustomerOrder> findTop8ByOrderByCreatedAtDesc();

    long countByStatus(OrderStatus status);

    boolean existsByOrderNumber(String orderNumber);
}
