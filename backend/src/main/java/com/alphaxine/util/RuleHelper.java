package com.alphaxine.util;

import com.alphaxine.model.*;
import com.alphaxine.repository.*;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Component;
import jakarta.annotation.PostConstruct;

@Component
public class RuleHelper {

    @Autowired
    private MaterialTypeRepository materialTypeRepo;
    @Autowired
    private VendorTypeRepository vendorTypeRepo;
    @Autowired
    private CurrencyRepository currencyRepo;
    @Autowired
    private CountryRepository countryRepo;
    @Autowired
    private MaterialGroupRepository materialGroupRepo;
    @Autowired
    private UnitOfMeasureRepository unitOfMeasureRepo;

    private static MaterialTypeRepository staticMaterialTypeRepo;
    private static VendorTypeRepository staticVendorTypeRepo;
    private static CurrencyRepository staticCurrencyRepo;
    private static CountryRepository staticCountryRepo;
    private static MaterialGroupRepository staticMaterialGroupRepo;
    private static UnitOfMeasureRepository staticUnitOfMeasureRepo;

    @PostConstruct
    public void init() {
        staticMaterialTypeRepo = this.materialTypeRepo;
        staticVendorTypeRepo = this.vendorTypeRepo;
        staticCurrencyRepo = this.currencyRepo;
        staticCountryRepo = this.countryRepo;
        staticMaterialGroupRepo = this.materialGroupRepo;
        staticUnitOfMeasureRepo = this.unitOfMeasureRepo;
    }

    public static void setMaterialType(Material entity, String value) {
        MaterialType mt = staticMaterialTypeRepo.findAll().stream()
                .filter(m -> m.getTypeName().equalsIgnoreCase(value)).findFirst().orElse(null);
        if (mt != null) entity.setMaterialType(mt);
    }
    
    public static void setMaterialType(MaterialChangeRequest entity, String value) {
        MaterialType mt = staticMaterialTypeRepo.findAll().stream()
                .filter(m -> m.getTypeName().equalsIgnoreCase(value)).findFirst().orElse(null);
        if (mt != null) entity.setMaterialType(mt);
    }
    
    public static void setMaterialGroup(Material entity, String value) {
        MaterialGroup mg = staticMaterialGroupRepo.findAll().stream()
                .filter(m -> m.getGroupName().equalsIgnoreCase(value)).findFirst().orElse(null);
        if (mg != null) entity.setMaterialGroup(mg);
    }
    
    public static void setMaterialGroup(MaterialChangeRequest entity, String value) {
        MaterialGroup mg = staticMaterialGroupRepo.findAll().stream()
                .filter(m -> m.getGroupName().equalsIgnoreCase(value)).findFirst().orElse(null);
        if (mg != null) entity.setMaterialGroup(mg);
    }
    
    public static void setVendorType(Vendor entity, String value) {
        VendorType vt = staticVendorTypeRepo.findAll().stream()
                .filter(m -> m.getTypeName().equalsIgnoreCase(value)).findFirst().orElse(null);
        if (vt != null) entity.setVendorType(vt);
    }

    public static void setCurrency(Vendor entity, String value) {
        Currency c = staticCurrencyRepo.findAll().stream()
                .filter(m -> m.getCurrencyCode().equalsIgnoreCase(value) || m.getCurrencyName().equalsIgnoreCase(value)).findFirst().orElse(null);
        if (c != null) entity.setCurrency(c);
    }

    public static void setCountry(Vendor entity, String value) {
        Country c = staticCountryRepo.findAll().stream()
                .filter(m -> m.getCountryCode().equalsIgnoreCase(value) || m.getCountryName().equalsIgnoreCase(value)).findFirst().orElse(null);
        if (c != null) entity.setCountry(c);
    }
    
    // Conditions Helpers
    public static boolean checkMaterialType(Material entity, String value) {
        return entity.getMaterialType() != null && entity.getMaterialType().getTypeName().equalsIgnoreCase(value);
    }
    
    public static boolean checkMaterialType(MaterialChangeRequest entity, String value) {
        return entity.getMaterialType() != null && entity.getMaterialType().getTypeName().equalsIgnoreCase(value);
    }

    public static boolean checkMaterialGroup(Material entity, String value) {
        return entity.getMaterialGroup() != null && entity.getMaterialGroup().getGroupName().equalsIgnoreCase(value);
    }
    
    public static boolean checkMaterialGroup(MaterialChangeRequest entity, String value) {
        return entity.getMaterialGroup() != null && entity.getMaterialGroup().getGroupName().equalsIgnoreCase(value);
    }

    public static boolean checkVendorType(Vendor entity, String value) {
        return entity.getVendorType() != null && entity.getVendorType().getTypeName().equalsIgnoreCase(value);
    }

    public static boolean checkCurrency(Vendor entity, String value) {
        return entity.getCurrency() != null && (entity.getCurrency().getCurrencyCode().equalsIgnoreCase(value) || entity.getCurrency().getCurrencyName().equalsIgnoreCase(value));
    }

    public static boolean checkCountry(Vendor entity, String value) {
        return entity.getCountry() != null && (entity.getCountry().getCountryCode().equalsIgnoreCase(value) || entity.getCountry().getCountryName().equalsIgnoreCase(value));
    }

    public static void setUnitOfMeasure(Material entity, String value) {
        UnitOfMeasure uom = staticUnitOfMeasureRepo.findAll().stream()
                .filter(u -> u.getUomCode().equalsIgnoreCase(value) || u.getUomName().equalsIgnoreCase(value)).findFirst().orElse(null);
        if (uom != null) entity.setUnitOfMeasure(uom);
    }

    public static void setUnitOfMeasure(MaterialChangeRequest entity, String value) {
        UnitOfMeasure uom = staticUnitOfMeasureRepo.findAll().stream()
                .filter(u -> u.getUomCode().equalsIgnoreCase(value) || u.getUomName().equalsIgnoreCase(value)).findFirst().orElse(null);
        if (uom != null) entity.setUnitOfMeasure(uom);
    }

    public static boolean checkUnitOfMeasure(Material entity, String value) {
        return entity.getUnitOfMeasure() != null && (entity.getUnitOfMeasure().getUomCode().equalsIgnoreCase(value) || entity.getUnitOfMeasure().getUomName().equalsIgnoreCase(value));
    }

    public static boolean checkUnitOfMeasure(MaterialChangeRequest entity, String value) {
        return entity.getUnitOfMeasure() != null && (entity.getUnitOfMeasure().getUomCode().equalsIgnoreCase(value) || entity.getUnitOfMeasure().getUomName().equalsIgnoreCase(value));
    }

    // LCNC Workflow & Validation Helpers
    public static void setPriority(BOMChangeRequest entity, String value) {
        if (entity != null) entity.setPriority(value);
    }

    public static void setPriority(Object entity, String value) {
        if (entity instanceof BOMChangeRequest) {
            ((BOMChangeRequest) entity).setPriority(value);
        }
    }

    public static void setStatus(BOMChangeRequest entity, String value) {
        if (entity != null) entity.setStatus(value);
    }

    public static void setStatus(MaterialChangeRequest entity, String value) {
        if (entity != null) entity.setStatus(value);
    }

    public static void setStatus(Vendor entity, String value) {
        if (entity != null) entity.setStatus(value);
    }

    public static void setStatus(Object entity, String value) {
        if (entity instanceof BOMChangeRequest) {
            ((BOMChangeRequest) entity).setStatus(value);
        } else if (entity instanceof MaterialChangeRequest) {
            ((MaterialChangeRequest) entity).setStatus(value);
        } else if (entity instanceof Vendor) {
            ((Vendor) entity).setStatus(value);
        }
    }

    public static void setComplianceStatus(Vendor entity, String value) {
        if (entity != null) entity.setComplianceStatus(value);
    }

    public static void setIncoterms(Vendor entity, String value) {
        if (entity != null) entity.setIncoterms(value);
    }

    public static void setPaymentTerms(Vendor entity, String value) {
        if (entity != null) entity.setPaymentTerms(value);
    }

    public static boolean isBlank(String str) {
        return str == null || str.trim().isEmpty();
    }

    public static boolean isNotBlank(String str) {
        return str != null && !str.trim().isEmpty();
    }

    public static void flagViolation(Object entity, String ruleName, String message) {
        System.out.println("[GOVERNANCE VIOLATION] Rule: " + ruleName + " | " + message);
        if (entity instanceof Vendor) {
            Vendor v = (Vendor) entity;
            v.setComplianceStatus("Non-Compliant");
        }
    }
}
