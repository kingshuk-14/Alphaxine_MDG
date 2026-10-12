package com.alphaxine.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "app_user")
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AppUser {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String username;

    @Column(nullable = true)
    private String email;

    @Column(name = "full_name", nullable = false)
    private String fullName;
    @Column(name = "password_hash", nullable = false, columnDefinition = "VARCHAR(255) DEFAULT 'Admin@123'")
    @Builder.Default
    private String passwordHash = "Admin@123";

    @Column(nullable = false, columnDefinition = "VARCHAR(50) DEFAULT 'USER'")
    @Builder.Default
    private String role = "USER";

    @Column(name = "must_change_password", nullable = false)
    @Builder.Default
    private Boolean mustChangePassword = true;
}
