package com.alphaxine.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CreateUserRequestDto {
    private String username;
    private String email;
    private String fullName;
    private String password;
    private String role;
    private String loginUrl;
    private String notificationMethod;
    private Boolean informViaEmail;
}
