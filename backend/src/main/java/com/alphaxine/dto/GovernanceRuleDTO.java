package com.alphaxine.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class GovernanceRuleDTO {
    private Long id;
    private String ruleId;
    private String ruleName;
    private String domain;
    private String ruleType;
    private String severity;
    private String status;
    private LocalDateTime lastModified;
    private LocalDateTime createdAt;
}
