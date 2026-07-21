package com.alphaxine.repository;

import com.alphaxine.model.MdgAutofillSession;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.UUID;
import java.util.Optional;

@Repository
public interface MdgAutofillSessionRepository extends JpaRepository<MdgAutofillSession, UUID> {
    Optional<MdgAutofillSession> findFirstByRecordId(Long recordId);
}
