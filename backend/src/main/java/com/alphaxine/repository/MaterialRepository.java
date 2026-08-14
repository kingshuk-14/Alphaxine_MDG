package com.alphaxine.repository;

import com.alphaxine.model.Material;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface MaterialRepository extends JpaRepository<Material, Long> {
    List<Material> findByIsActiveTrue();
    List<Material> findByMaterialNameContainingIgnoreCaseAndIsActiveTrue(String materialName);
    List<Material> findByMaterialCodeContainingIgnoreCaseAndIsActiveTrue(String materialCode);
    java.util.Optional<Material> findByMaterialCode(String materialCode);
}
