package com.alphaxine.repository;

import com.alphaxine.model.BOMRecordComponent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface BOMRecordComponentRepository extends JpaRepository<BOMRecordComponent, Long> {
}
