package com.kdpocketzone.shop.product;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.util.List;

public interface ProductRepository extends JpaRepository<Product, Long> {

    @Query("""
            select p from Product p
            where (:activeOnly = false or p.active = true)
              and (:type is null or p.type = :type)
              and (:featured is null or p.featured = :featured)
              and (:q is null
                   or lower(p.name) like lower(concat('%', :q, '%'))
                   or lower(coalesce(p.setName, '')) like lower(concat('%', :q, '%'))
                   or lower(coalesce(p.cardNumber, '')) like lower(concat('%', :q, '%')))
            """)
    List<Product> search(@Param("activeOnly") boolean activeOnly,
                         @Param("type") ProductType type,
                         @Param("featured") Boolean featured,
                         @Param("q") String q);

    List<Product> findByActiveTrue();
}
