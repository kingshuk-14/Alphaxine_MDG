package com.alphaxine.repository;

import com.alphaxine.model.UserPagePermission;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface UserPagePermissionRepository extends JpaRepository<UserPagePermission, Long> {
    List<UserPagePermission> findByUserId(Long userId);
    void deleteByUserId(Long userId);
}
