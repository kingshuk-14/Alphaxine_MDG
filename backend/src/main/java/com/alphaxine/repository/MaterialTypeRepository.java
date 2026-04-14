package com.alphaxine.repository;

import com.alphaxine.model.MaterialType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MaterialTypeRepository extends JpaRepository<MaterialType, Long> {
    List<MaterialType> findByIsActiveTrue();
    MaterialType findByTypeName(String typeName);
}
