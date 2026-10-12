package com.alphaxine.controller;

import com.alphaxine.dto.PagePermissionDto;
import com.alphaxine.dto.PermissionUpdateDto;
import com.alphaxine.dto.UserDto;
import com.alphaxine.model.AppUser;
import com.alphaxine.model.UserPagePermission;
import com.alphaxine.repository.AppUserRepository;
import com.alphaxine.repository.UserPagePermissionRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import com.alphaxine.service.EmailService;
import com.alphaxine.model.SystemSetting;
import com.alphaxine.repository.SystemSettingRepository;

import com.alphaxine.dto.CreateUserRequestDto;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminSettingsController {

    private final AppUserRepository userRepository;
    private final UserPagePermissionRepository permissionRepository;
    private final EmailService emailService;
    private final SystemSettingRepository systemSettingRepository;

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        List<UserDto> users = userRepository.findAll().stream()
                .filter(u -> !"SUPER_ADMIN".equals(u.getRole()) && !"DELETED".equals(u.getRole()))
                .map(u -> new UserDto(u.getId(), u.getUsername(), u.getFullName()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(users);
    }

    @PostMapping("/users")
    @Transactional
    public ResponseEntity<UserDto> createUser(@RequestBody CreateUserRequestDto request) {
        if (userRepository.findByUsername(request.getUsername()).isPresent()) {
            return ResponseEntity.badRequest().build();
        }
        
        AppUser newUser = AppUser.builder()
                .username(request.getUsername())
                .email(request.getEmail())
                .fullName(request.getFullName())
                .passwordHash(request.getPassword())
                .role(request.getRole() != null ? request.getRole() : "USER")
                .mustChangePassword(true) // Force change password on first login
                .build();
                
        userRepository.save(newUser);
        
        // Check if the admin chose to inform via mail or in person
        boolean isEmailExplicit = "EMAIL".equalsIgnoreCase(request.getNotificationMethod()) 
                || Boolean.TRUE.equals(request.getInformViaEmail());
        boolean isInPersonExplicit = "IN_PERSON".equalsIgnoreCase(request.getNotificationMethod())
                || Boolean.FALSE.equals(request.getInformViaEmail());

        boolean shouldSendMail = isEmailExplicit && !isInPersonExplicit;

        if (shouldSendMail) {
            try {
                String adminEmail = systemSettingRepository.findById("admin_email")
                        .map(SystemSetting::getValue)
                        .orElse(com.alphaxine.config.MailConfig.SMTP_USERNAME);

                emailService.sendWelcomeEmail(
                        adminEmail, 
                        newUser.getEmail(), 
                        newUser.getUsername(), 
                        request.getPassword(), 
                        request.getLoginUrl() != null ? request.getLoginUrl() : "http://localhost:5173/login"
                );
            } catch (Exception ex) {
                // Email sending failure must never prevent user creation or rollback transaction
                System.err.println("Could not send welcome email: " + ex.getMessage());
            }
        }
        
        return ResponseEntity.ok(new UserDto(newUser.getId(), newUser.getUsername(), newUser.getFullName()));
    }

    @GetMapping("/users/{userId}/permissions")
    public ResponseEntity<List<PagePermissionDto>> getUserPermissions(@PathVariable Long userId) {
        List<PagePermissionDto> perms = permissionRepository.findByUserId(userId).stream()
                .map(p -> new PagePermissionDto(p.getPageName(), p.getAccessLevel(), p.getFilters()))
                .collect(Collectors.toList());
        return ResponseEntity.ok(perms);
    }

    @PutMapping("/users/{userId}/permissions")
    @Transactional
    public ResponseEntity<Void> updateUserPermissions(@PathVariable Long userId, @RequestBody PermissionUpdateDto updateDto) {
        AppUser user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));

        permissionRepository.deleteByUserId(userId);
        permissionRepository.flush();
        
        if (updateDto.getPermissions() != null) {
            List<UserPagePermission> newPerms = updateDto.getPermissions().stream()
                    .map(dto -> UserPagePermission.builder()
                            .user(user)
                            .pageName(dto.getPageName())
                            .accessLevel(dto.getAccessLevel())
                            .filters(dto.getFilters())
                            .build())
                    .collect(Collectors.toList());
            permissionRepository.saveAll(newPerms);
        }

        return ResponseEntity.ok().build();
    }

    @DeleteMapping("/users/{userId}")
    @Transactional
    public ResponseEntity<Void> deleteUser(@PathVariable Long userId) {
        AppUser user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found"));
        user.setRole("DELETED");
        userRepository.save(user);
        return ResponseEntity.ok().build();
    }
}
