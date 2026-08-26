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

import com.alphaxine.dto.CreateUserRequestDto;
import java.util.List;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/admin")
@RequiredArgsConstructor
public class AdminSettingsController {

    private final AppUserRepository userRepository;
    private final UserPagePermissionRepository permissionRepository;

    @GetMapping("/users")
    public ResponseEntity<List<UserDto>> getAllUsers() {
        List<UserDto> users = userRepository.findAll().stream()
                .filter(u -> !"SUPER_ADMIN".equals(u.getRole()))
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
                .fullName(request.getFullName())
                .passwordHash(request.getPassword())
                .role(request.getRole() != null ? request.getRole() : "USER")
                .mustChangePassword(true) // Force change password on first login
                .build();
                
        userRepository.save(newUser);
        
        return ResponseEntity.ok(new UserDto(newUser.getId(), newUser.getUsername(), newUser.getFullName()));
    }

    @GetMapping("/users/{userId}/permissions")
    public ResponseEntity<List<PagePermissionDto>> getUserPermissions(@PathVariable Long userId) {
        List<PagePermissionDto> perms = permissionRepository.findByUserId(userId).stream()
                .map(p -> new PagePermissionDto(p.getPageName(), p.getAccessLevel()))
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
                            .build())
                    .collect(Collectors.toList());
            permissionRepository.saveAll(newPerms);
        }

        return ResponseEntity.ok().build();
    }
}
