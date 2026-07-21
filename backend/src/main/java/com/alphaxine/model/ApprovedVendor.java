package com.alphaxine.model;

import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.hibernate.annotations.CreationTimestamp;
import com.fasterxml.jackson.annotation.JsonIgnore;

import java.time.LocalDateTime;

@Data
@Entity
@Builder
@NoArgsConstructor
@AllArgsConstructor
@Table(name = "approved_vendors")
public class ApprovedVendor {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, unique = true)
    private String vendorNumber;

    @Column(nullable = false)
    private String vendorName;

    // Stage 1 - General Data
    @Column(name = "vendor_short_name")
    private String vendorShortName;

    @Column(name = "region")
    private String region;

    @Column(name = "address", columnDefinition = "LONGTEXT")
    private String address;

    @Column(name = "language")
    private String language;

    @Column(name = "tax_id")
    private String taxId;

    // Stage 2 - Company Code Data
    @Column(name = "reconciliation_account")
    private String reconciliationAccount;

    @Column(name = "payment_terms")
    private String paymentTerms;

    @Column(name = "bank_key")
    private String bankKey;

    @Column(name = "bank_account_number")
    private String bankAccountNumber;

    @Column(name = "iban")
    private String iban;

    // Stage 3 - Purchasing Organization Data
    @Column(name = "purchasing_organization")
    private String purchasingOrganization;

    @Column(name = "order_currency")
    private String orderCurrency;

    @Column(name = "incoterms")
    private String incoterms;

    @Column(name = "minimum_order_value")
    private Double minimumOrderValue;

    @Column(name = "vendor_evaluation_score")
    private Double vendorEvaluationScore;

    @Column(name = "compliance_status")
    private String complianceStatus;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "vendor_type_id")
    private VendorType vendorType;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "country_id")
    private Country country;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "currency_id")
    private Currency currency;

    @JsonIgnore
    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "original_request_id")
    private Vendor originalRequest;

    @CreationTimestamp
    @Column(name = "approved_at", updatable = false)
    private LocalDateTime approvedAt;
}
