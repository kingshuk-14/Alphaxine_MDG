package com.alphaxine.service.impl;

import com.alphaxine.dto.AuditTrailCommentDto;
import com.alphaxine.dto.AuditTrailDeltaDto;
import com.alphaxine.dto.AuditTrailDto;
import com.alphaxine.model.AuditTrail;
import com.alphaxine.model.AuditTrailComment;
import com.alphaxine.model.AuditTrailDelta;
import com.alphaxine.repository.AuditTrailCommentRepository;
import com.alphaxine.repository.AuditTrailDeltaRepository;
import com.alphaxine.repository.AuditTrailRepository;
import com.alphaxine.service.AuditTrailService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class AuditTrailServiceImpl implements AuditTrailService {

    private final AuditTrailRepository auditTrailRepository;
    private final AuditTrailCommentRepository auditTrailCommentRepository;
    private final AuditTrailDeltaRepository auditTrailDeltaRepository;

    @Override
    @Transactional(readOnly = true)
    public AuditTrailDto getAuditTrailByRequestId(String requestId) {
        java.util.Optional<AuditTrail> auditTrailOpt = auditTrailRepository.findByRequestId(requestId);
        
        if (auditTrailOpt.isEmpty()) {
            AuditTrailDto emptyDto = new AuditTrailDto();
            emptyDto.setRequestId(requestId);
            emptyDto.setDeltas(java.util.Collections.emptyList());
            emptyDto.setComments(java.util.Collections.emptyList());
            return emptyDto;
        }
        
        AuditTrail auditTrail = auditTrailOpt.get();

        List<AuditTrailDelta> deltas = auditTrailDeltaRepository.findByAuditTrailId(auditTrail.getId());
        List<AuditTrailComment> comments = auditTrailCommentRepository.findByAuditTrailIdOrderByCreatedAtDesc(auditTrail.getId());

        AuditTrailDto dto = new AuditTrailDto();
        dto.setId(auditTrail.getId());
        dto.setRequestId(auditTrail.getRequestId());
        dto.setRequestType(auditTrail.getRequestType());
        dto.setCurrentStage(auditTrail.getCurrentStage());
        dto.setStatus(auditTrail.getStatus());
        dto.setCreatedAt(auditTrail.getCreatedAt());
        dto.setUpdatedAt(auditTrail.getUpdatedAt());

        dto.setDeltas(deltas.stream().map(d -> {
            AuditTrailDeltaDto dDto = new AuditTrailDeltaDto();
            dDto.setId(d.getId());
            dDto.setAuditTrailId(d.getAuditTrailId());
            dDto.setFieldName(d.getFieldName());
            dDto.setBeforeValue(d.getBeforeValue());
            dDto.setAfterValue(d.getAfterValue());
            dDto.setImpact(d.getImpact());
            return dDto;
        }).collect(Collectors.toList()));

        dto.setComments(comments.stream().map(this::mapToCommentDto).collect(Collectors.toList()));

        return dto;
    }

    @Override
    @Transactional
    public void logStatusChange(String requestId, String requestType, String currentStage, String status, List<AuditTrailDelta> deltas) {
        AuditTrail auditTrail = auditTrailRepository.findByRequestId(requestId)
                .orElseGet(() -> AuditTrail.builder()
                        .requestId(requestId)
                        .requestType(requestType)
                        .build());

        auditTrail.setCurrentStage(currentStage);
        auditTrail.setStatus(status);
        auditTrail = auditTrailRepository.save(auditTrail);

        if (deltas != null && !deltas.isEmpty()) {
            for (AuditTrailDelta delta : deltas) {
                delta.setAuditTrailId(auditTrail.getId());
                auditTrailDeltaRepository.save(delta);
            }
        }
    }

    @Override
    @Transactional
    public AuditTrailCommentDto addComment(String requestId, String commentText, String authorName) {
        AuditTrail auditTrail = auditTrailRepository.findByRequestId(requestId)
                .orElseGet(() -> {
                    AuditTrail newTrail = AuditTrail.builder()
                            .requestId(requestId)
                            .requestType("UNKNOWN")
                            .currentStage("Draft")
                            .status("PENDING")
                            .build();
                    return auditTrailRepository.save(newTrail);
                });

        String initials = "";
        if (authorName != null && !authorName.isEmpty()) {
            String[] parts = authorName.split(" ");
            if (parts.length > 1) {
                initials = parts[0].substring(0, 1) + parts[1].substring(0, 1);
            } else {
                initials = parts[0].substring(0, 1);
            }
        }

        AuditTrailComment comment = AuditTrailComment.builder()
                .auditTrailId(auditTrail.getId())
                .commentText(commentText)
                .authorName(authorName)
                .authorInitials(initials.toUpperCase())
                .build();

        comment = auditTrailCommentRepository.save(comment);
        return mapToCommentDto(comment);
    }

    private AuditTrailCommentDto mapToCommentDto(AuditTrailComment comment) {
        AuditTrailCommentDto dto = new AuditTrailCommentDto();
        dto.setId(comment.getId());
        dto.setAuditTrailId(comment.getAuditTrailId());
        dto.setCommentText(comment.getCommentText());
        dto.setAuthorName(comment.getAuthorName());
        dto.setAuthorInitials(comment.getAuthorInitials());
        dto.setCreatedAt(comment.getCreatedAt());
        return dto;
    }

    @Override
    @Transactional
    public void updateAuditTrailStage(String requestId, String newStage) {
        AuditTrail auditTrail = auditTrailRepository.findByRequestId(requestId)
                .orElseGet(() -> {
                    AuditTrail newTrail = AuditTrail.builder()
                            .requestId(requestId)
                            .requestType("UNKNOWN")
                            .currentStage("Draft & Submitted")
                            .status("PENDING")
                            .build();
                    return auditTrailRepository.save(newTrail);
                });

        auditTrail.setCurrentStage(newStage);
        auditTrailRepository.save(auditTrail);
    }
}
