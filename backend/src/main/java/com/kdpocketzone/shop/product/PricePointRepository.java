package com.kdpocketzone.shop.product;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.LocalDate;
import java.util.Collection;
import java.util.List;
import java.util.Optional;

public interface PricePointRepository extends JpaRepository<PricePoint, Long> {

    Optional<PricePoint> findByProductIdAndRecordedOn(Long productId, LocalDate recordedOn);

    @Query("""
            select pp from PricePoint pp
            where pp.product.id in :ids and pp.recordedOn >= :since
            order by pp.recordedOn asc
            """)
    List<PricePoint> findHistory(@Param("ids") Collection<Long> ids, @Param("since") LocalDate since);

    List<PricePoint> findByProductIdOrderByRecordedOnAsc(Long productId);

    void deleteByProductId(Long productId);
}
