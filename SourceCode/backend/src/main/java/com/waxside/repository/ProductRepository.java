package com.waxside.repository;

import com.waxside.entity.Product;
import jakarta.persistence.LockModeType;
import org.springframework.data.jpa.repository.*;
import org.springframework.data.repository.query.Param;

import java.util.List;
import java.util.Optional;

public interface ProductRepository extends JpaRepository<Product, Long>, JpaSpecificationExecutor<Product> {

    /**
     * Loads a product with a row lock (SELECT ... FOR UPDATE) so two parallel
     * checkouts can never sell the same last copy.
     */
    @Lock(LockModeType.PESSIMISTIC_WRITE)
    @Query("select p from Product p where p.id = :id")
    Optional<Product> findByIdForUpdate(@Param("id") Long id);

    @Query("select distinct p.pressing from Product p order by p.pressing")
    List<String> findDistinctPressings();
}
