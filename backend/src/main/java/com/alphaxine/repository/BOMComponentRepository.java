package com.alphaxine.repository;

import com.alphaxine.model.BOMComponent;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface BOMComponentRepository extends JpaRepository<BOMComponent, Long> {
    List<BOMComponent> findByBomChangeRequestId(Long bomChangeRequestId);
}
