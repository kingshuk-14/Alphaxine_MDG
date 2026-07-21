package com.alphaxine.repository;

import com.alphaxine.model.MdgUploadParseResult;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.UUID;

@Repository
public interface MdgUploadParseResultRepository extends JpaRepository<MdgUploadParseResult, UUID> {
}
