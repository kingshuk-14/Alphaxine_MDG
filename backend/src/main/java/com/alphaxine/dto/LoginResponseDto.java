package com.alphaxine.dto;

import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class LoginResponseDto {
    private String token; // For simplicity in this mock, we will just pass a basic token
    private UserDto user;
    private String role;
    private Boolean mustChangePassword;
}
