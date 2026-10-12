package com.alphaxine.controller;

import com.alphaxine.dto.ChangePasswordRequestDto;
import com.alphaxine.dto.LoginRequestDto;
import com.alphaxine.dto.LoginResponseDto;
import com.alphaxine.dto.UserDto;
import com.alphaxine.model.AppUser;
import com.alphaxine.repository.AppUserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;
import java.util.UUID;

@RestController
@RequestMapping("/api/auth")
@RequiredArgsConstructor
public class AuthController {

    private final AppUserRepository userRepository;

    @PostMapping("/login")
    public ResponseEntity<?> login(@RequestBody LoginRequestDto request) {
        Optional<AppUser> userOpt = userRepository.findByUsername(request.getUsername());
        
        if (userOpt.isPresent()) {
            AppUser user = userOpt.get();
            
            if ("DELETED".equals(user.getRole())) {
                return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Account has been disabled");
            }

            // Simple string matching since we aren't hashing for this mock implementation yet
            if (user.getPasswordHash().equals(request.getPassword())) {
                UserDto userDto = new UserDto(user.getId(), user.getUsername(), user.getFullName());
                
                LoginResponseDto response = LoginResponseDto.builder()
                        .token(UUID.randomUUID().toString()) // Mock token
                        .user(userDto)
                        .role(user.getRole())
                        .mustChangePassword(user.getMustChangePassword())
                        .build();
                        
                return ResponseEntity.ok(response);
            }
        }
        
        return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body("Invalid username or password");
    }

    @PostMapping("/change-password")
    public ResponseEntity<?> changePassword(@RequestBody ChangePasswordRequestDto request) {
        Optional<AppUser> userOpt = userRepository.findByUsername(request.getUsername());
        
        if (userOpt.isPresent()) {
            AppUser user = userOpt.get();
            user.setPasswordHash(request.getNewPassword());
            user.setMustChangePassword(false);
            userRepository.save(user);
            return ResponseEntity.ok().build();
        }
        
        return ResponseEntity.badRequest().body("User not found");
    }
}
