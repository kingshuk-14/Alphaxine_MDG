package com.alphaxine.config;

import com.alphaxine.model.AppUser;
import com.alphaxine.repository.AppUserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class DataLoaderConfig {

    @Bean
    public CommandLineRunner loadSuperAdmin(AppUserRepository userRepository) {
        return args -> {
            if (userRepository.findByUsername("SuperAdmin").isEmpty()) {
                AppUser superAdmin = AppUser.builder()
                        .username("SuperAdmin")
                        .fullName("System Administrator")
                        .passwordHash("Admin@123")
                        .role("SUPER_ADMIN")
                        .mustChangePassword(false)
                        .build();
                userRepository.save(superAdmin);
                System.out.println("SuperAdmin user created!");
            }
        };
    }
}
