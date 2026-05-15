package com.alphaxine.repository;

import com.alphaxine.model.GovernanceDomain;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface GovernanceDomainRepository extends JpaRepository<GovernanceDomain, Long> {
    Optional<GovernanceDomain> findByDomainName(String domainName);
    List<GovernanceDomain> findByIsActiveTrue();
}
