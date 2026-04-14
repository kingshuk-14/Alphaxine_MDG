package com.alphaxine.repository;

import com.alphaxine.model.UnitOfMeasure;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface UnitOfMeasureRepository extends JpaRepository<UnitOfMeasure, Long> {
    List<UnitOfMeasure> findByIsActiveTrue();
    UnitOfMeasure findByUomCode(String uomCode);
}
