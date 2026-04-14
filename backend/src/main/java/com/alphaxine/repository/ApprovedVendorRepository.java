package com.alphaxine.repository;

import com.alphaxine.model.ApprovedVendor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface ApprovedVendorRepository extends JpaRepository<ApprovedVendor, Long> {
    Optional<ApprovedVendor> findByVendorNumber(String vendorNumber);
}
