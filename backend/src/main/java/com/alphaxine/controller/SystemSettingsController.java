package com.alphaxine.controller;

import com.alphaxine.model.SystemSetting;
import com.alphaxine.repository.SystemSettingRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.bind.annotation.*;

import java.util.Optional;

@RestController
@RequestMapping("/api/settings")
@RequiredArgsConstructor
public class SystemSettingsController {

    private final SystemSettingRepository systemSettingRepository;

    @GetMapping("/{key}")
    public ResponseEntity<String> getSetting(@PathVariable String key) {
        Optional<SystemSetting> setting = systemSettingRepository.findById(key);
        return setting.map(s -> ResponseEntity.ok(s.getValue()))
                .orElse(ResponseEntity.ok(""));
    }

    @PutMapping("/{key}")
    @Transactional
    public ResponseEntity<Void> updateSetting(@PathVariable String key, @RequestBody String value) {
        SystemSetting setting = systemSettingRepository.findById(key)
                .orElse(SystemSetting.builder().key(key).build());
        
        setting.setValue(value);
        systemSettingRepository.save(setting);
        
        return ResponseEntity.ok().build();
    }
}
