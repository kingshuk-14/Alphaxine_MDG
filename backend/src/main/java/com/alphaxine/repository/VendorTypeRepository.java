package com.alphaxine.repository;

import com.alphaxine.model.VendorType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VendorTypeRepository extends JpaRepository<VendorType, Long> {
    List<VendorType> findByIsActiveTrue();
}
