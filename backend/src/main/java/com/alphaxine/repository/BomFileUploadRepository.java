package com.alphaxine.repository;

import com.alphaxine.model.BomFileUpload;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface BomFileUploadRepository extends JpaRepository<BomFileUpload, Long> {
    List<BomFileUpload> findByUploadRequestId(Long uploadRequestId);
    List<BomFileUpload> findAllByOrderByCreatedAtDesc();
}
