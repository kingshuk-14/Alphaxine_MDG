package com.alphaxine.service;

import com.alphaxine.model.DynamicRule;
import com.alphaxine.repository.DynamicRuleRepository;
import jakarta.annotation.PostConstruct;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.kie.api.KieServices;
import org.kie.api.builder.KieBuilder;
import org.kie.api.builder.KieFileSystem;
import org.kie.api.builder.KieRepository;
import org.kie.api.builder.Message;
import org.kie.api.runtime.KieContainer;
import org.kie.api.runtime.KieSession;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@Slf4j
@RequiredArgsConstructor
public class DroolsRuleEngineService {

    private final DynamicRuleRepository dynamicRuleRepository;
    private final KieServices kieServices;

    private KieContainer kieContainer;

    @PostConstruct
    public void init() {
        reloadRules();
    }

    public synchronized void reloadRules() {
        log.info("Reloading Drools rules from database...");
        List<DynamicRule> activeRules = dynamicRuleRepository.findByIsActiveTrue();
        
        KieFileSystem kieFileSystem = kieServices.newKieFileSystem();
        
        for (DynamicRule rule : activeRules) {
            String path = "src/main/resources/rules/" + rule.getRuleName() + ".drl";
            kieFileSystem.write(path, rule.getRuleContent());
            log.debug("Loaded rule {}: \n{}", rule.getRuleName(), rule.getRuleContent());
        }

        KieBuilder kieBuilder = kieServices.newKieBuilder(kieFileSystem);
        kieBuilder.buildAll();

        if (kieBuilder.getResults().hasMessages(Message.Level.ERROR)) {
            log.error("Errors compiling Drools rules: {}", kieBuilder.getResults().toString());
            // We shouldn't crash the entire app if a user saved a bad rule in the database
            // Just return early so the app can start and the user can fix the rule in the UI
            this.kieContainer = null;
            return;
        }

        KieRepository kieRepository = kieServices.getRepository();
        this.kieContainer = kieServices.newKieContainer(kieRepository.getDefaultReleaseId());
        log.info("Drools rules successfully reloaded.");
    }

    public <T> T fireRulesForEntity(T entity) {
        if (kieContainer == null) {
            log.warn("KieContainer is not initialized.");
            return entity;
        }

        KieSession kieSession = kieContainer.newKieSession();
        try {
            kieSession.insert(entity);
            kieSession.fireAllRules();
        } finally {
            kieSession.dispose();
        }
        return entity;
    }
}
