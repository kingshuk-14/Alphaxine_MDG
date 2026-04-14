package com.alphaxine.repository;

import com.alphaxine.model.MaterialGroup;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MaterialGroupRepository extends JpaRepository<MaterialGroup, Long> {
    List<MaterialGroup> findByIsActiveTrue();
    MaterialGroup findByGroupName(String groupName);
}
