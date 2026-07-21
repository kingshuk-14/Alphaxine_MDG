package com.alphaxine.repository;

import com.alphaxine.model.MdgAutofillAudit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface MdgAutofillAuditRepository extends JpaRepository<MdgAutofillAudit, Long> {
}
