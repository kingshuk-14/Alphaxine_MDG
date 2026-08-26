package com.alphaxine.dto;

import lombok.AllArgsConstructor;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class VendorDTO {
    private Long id;
    private String vendorNumber;
    private String vendorName;
    private String vendorTypeName;
    private String countryName;
    private String currencyName;
    private String reasonForChange;
    private String submittedBy;
    private String status;

    // Stage 1 - General Data
    private String vendorShortName;
    private String region;
    private String address;
    private String language;
    private String taxId;

    // Stage 2 - Company Code Data
    private String reconciliationAccount;
    private String paymentTerms;
    private String bankKey;
    private String bankAccountNumber;
    private String iban;

    // Stage 3 - Purchasing Organization Data
    private String purchasingOrganization;
    private String orderCurrency;
    private String incoterms;
    private Double minimumOrderValue;
    private Double vendorEvaluationScore;
    private String complianceStatus;
}
