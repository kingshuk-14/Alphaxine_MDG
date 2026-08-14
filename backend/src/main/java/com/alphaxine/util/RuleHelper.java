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

    private static MaterialTypeRepository staticMaterialTypeRepo;
    private static VendorTypeRepository staticVendorTypeRepo;
    private static CurrencyRepository staticCurrencyRepo;
    private static CountryRepository staticCountryRepo;
    private static MaterialGroupRepository staticMaterialGroupRepo;

    @PostConstruct
    public void init() {
        staticMaterialTypeRepo = this.materialTypeRepo;
        staticVendorTypeRepo = this.vendorTypeRepo;
        staticCurrencyRepo = this.currencyRepo;
        staticCountryRepo = this.countryRepo;
        staticMaterialGroupRepo = this.materialGroupRepo;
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
}
