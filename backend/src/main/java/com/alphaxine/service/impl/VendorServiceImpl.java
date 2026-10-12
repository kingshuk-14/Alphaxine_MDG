package com.alphaxine.service.impl;

import com.alphaxine.model.ApprovedVendor;
import com.alphaxine.model.Country;
import com.alphaxine.model.Currency;
import com.alphaxine.model.Vendor;
import com.alphaxine.model.VendorType;
import com.alphaxine.repository.ApprovedVendorRepository;
import com.alphaxine.repository.CountryRepository;
import com.alphaxine.repository.CurrencyRepository;
import com.alphaxine.repository.VendorRepository;
import com.alphaxine.repository.VendorTypeRepository;
import com.alphaxine.service.VendorService;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class VendorServiceImpl implements VendorService {

    private final VendorRepository vendorRepository;
    private final ApprovedVendorRepository approvedVendorRepository;
    private final VendorTypeRepository vendorTypeRepository;
    private final CountryRepository countryRepository;
    private final CurrencyRepository currencyRepository;
    private final com.alphaxine.repository.ErpSyncLogRepository erpSyncLogRepository;
    private final com.alphaxine.service.DroolsRuleEngineService droolsRuleEngineService;
    private final com.alphaxine.service.AuditTrailService auditTrailService;

    @Override
    public Vendor createVendor(Vendor vendor) {
        if (vendor.getVendorNumber() == null || vendor.getVendorNumber().isEmpty()) {
            vendor.setVendorNumber("VND-" + System.currentTimeMillis());
        }
        
        // Apply Drools Rules
        droolsRuleEngineService.fireRulesForEntity(vendor);
        
        Vendor savedVendor = vendorRepository.save(vendor);
        
        // Log Audit Trail
        auditTrailService.logStatusChange(savedVendor.getVendorNumber(), "VENDOR", "Draft", "PENDING", null);
        
        return savedVendor;
    }

    @Override
    public VendorType addVendorType(VendorType vendorType) {
        return vendorTypeRepository.save(vendorType);
    }

    @Override
    public Country addCountry(Country country) {
        return countryRepository.save(country);
    }

    @Override
    public Currency addCurrency(Currency currency) {
        return currencyRepository.save(currency);
    }

    @Override
    public List<VendorType> getVendorTypes() {
        return vendorTypeRepository.findByIsActiveTrue();
    }

    @Override
    public List<Country> getCountries() {
        return countryRepository.findByIsActiveTrue();
    }

    @Override
    public List<Currency> getCurrencies() {
        return currencyRepository.findByIsActiveTrue();
    }

    @Override
    public Map<String, Object> uploadVendor(Map<String, Object> vendorData) {
        return new HashMap<>();
    }

    @Override
    public List<Vendor> getMyChangeRequests(String username) {
        return vendorRepository.findBySubmittedBy(username);
    }

    @Override
    public List<Vendor> getAllChangeRequests() {
        return vendorRepository.findAll();
    }

    @Override
    public List<ApprovedVendor> getApprovedVendors() {
        return approvedVendorRepository.findAll();
    }

    @Override
    public List<Vendor> getVendorList() {
        return vendorRepository.findAll().stream()
                .filter(v -> "APPROVED".equalsIgnoreCase(v.getStatus()))
                .toList();
    }

    @Override
    @Transactional
    public Vendor updateStatus(Long id, String status) {
        Vendor vendor = vendorRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Vendor not found"));
        
        vendor.setStatus(status);
        Vendor savedVendor = vendorRepository.save(vendor);

        if ("APPROVED".equalsIgnoreCase(status)) {
            ApprovedVendor approvedVendor = ApprovedVendor.builder()
                    .vendorNumber(vendor.getVendorNumber())
                    .vendorName(vendor.getVendorName())
                    .vendorShortName(vendor.getVendorShortName())
                    .region(vendor.getRegion())
                    .address(vendor.getAddress())
                    .language(vendor.getLanguage())
                    .taxId(vendor.getTaxId())
                    .reconciliationAccount(vendor.getReconciliationAccount())
                    .paymentTerms(vendor.getPaymentTerms())
                    .bankKey(vendor.getBankKey())
                    .bankAccountNumber(vendor.getBankAccountNumber())
                    .iban(vendor.getIban())
                    .purchasingOrganization(vendor.getPurchasingOrganization())
                    .orderCurrency(vendor.getOrderCurrency())
                    .incoterms(vendor.getIncoterms())
                    .minimumOrderValue(vendor.getMinimumOrderValue())
                    .vendorEvaluationScore(vendor.getVendorEvaluationScore())
                    .complianceStatus(vendor.getComplianceStatus())
                    .vendorType(vendor.getVendorType())
                    .country(vendor.getCountry())
                    .currency(vendor.getCurrency())
                    .originalRequest(vendor)
                    .approvedAt(LocalDateTime.now())
                    .build();
            approvedVendorRepository.save(approvedVendor);

            com.alphaxine.model.ErpSyncLog log = com.alphaxine.model.ErpSyncLog.builder()
                    .entityType("VENDOR")
                    .entityId(vendor.getId())
                    .syncDirection("PUSH")
                    .status("PENDING")
                    .build();
            erpSyncLogRepository.save(log);
        }
        
        // Log Audit Trail
        String stage = "APPROVED".equalsIgnoreCase(status) ? "ERP Sync" : "Governance";
        auditTrailService.logStatusChange(savedVendor.getVendorNumber(), "VENDOR", stage, status, null);

        return savedVendor;
    }

    @Override
    public Map<String, Object> updateStatusByVendorNumber(String vendorNumber, String status) {
        Map<String, Object> response = new HashMap<>();
        
        try {
            Vendor vendor = vendorRepository.findByVendorNumber(vendorNumber)
                    .orElseThrow(() -> new RuntimeException("Vendor with number " + vendorNumber + " not found"));
            
            vendor.setStatus(status);
            vendor.setUpdatedAt(LocalDateTime.now());
            Vendor updatedVendor = vendorRepository.save(vendor);
            
            // If approved, copy to approved vendors table
            if ("APPROVED".equals(status)) {
                ApprovedVendor approvedVendor = ApprovedVendor.builder()
                        .vendorNumber(updatedVendor.getVendorNumber())
                        .vendorName(updatedVendor.getVendorName())
                        .vendorShortName(updatedVendor.getVendorShortName())
                        .region(updatedVendor.getRegion())
                        .address(updatedVendor.getAddress())
                        .language(updatedVendor.getLanguage())
                        .taxId(updatedVendor.getTaxId())
                        .reconciliationAccount(updatedVendor.getReconciliationAccount())
                        .paymentTerms(updatedVendor.getPaymentTerms())
                        .bankKey(updatedVendor.getBankKey())
                        .bankAccountNumber(updatedVendor.getBankAccountNumber())
                        .iban(updatedVendor.getIban())
                        .purchasingOrganization(updatedVendor.getPurchasingOrganization())
                        .orderCurrency(updatedVendor.getOrderCurrency())
                        .incoterms(updatedVendor.getIncoterms())
                        .minimumOrderValue(updatedVendor.getMinimumOrderValue())
                        .vendorEvaluationScore(updatedVendor.getVendorEvaluationScore())
                        .complianceStatus(updatedVendor.getComplianceStatus())
                        .vendorType(updatedVendor.getVendorType())
                        .country(updatedVendor.getCountry())
                        .currency(updatedVendor.getCurrency())
                        .originalRequest(updatedVendor)
                        .approvedAt(LocalDateTime.now())
                        .build();
                approvedVendorRepository.save(approvedVendor);

                com.alphaxine.model.ErpSyncLog log = com.alphaxine.model.ErpSyncLog.builder()
                        .entityType("VENDOR")
                        .entityId(updatedVendor.getId())
                        .syncDirection("PUSH")
                        .status("PENDING")
                        .build();
                erpSyncLogRepository.save(log);
            }
            
            // Log Audit Trail
            String stage = "APPROVED".equals(status) ? "ERP Sync" : "Governance";
            auditTrailService.logStatusChange(updatedVendor.getVendorNumber(), "VENDOR", stage, status, null);
            
            response.put("success", true);
            response.put("message", "Vendor request " + status.toLowerCase() + " successfully");
            response.put("data", updatedVendor);
        } catch (Exception e) {
            response.put("success", false);
            response.put("message", "Error updating vendor status: " + e.getMessage());
        }
        
        return response;
    }
}
