package com.alphaxine.repository;

import com.alphaxine.model.MdgDocumentUpload;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.UUID;

@Repository
public interface MdgDocumentUploadRepository extends JpaRepository<MdgDocumentUpload, UUID> {
}
