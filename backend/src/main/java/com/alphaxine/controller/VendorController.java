package com.alphaxine.controller;

import com.alphaxine.model.ApprovedVendor;
import com.alphaxine.model.Country;
import com.alphaxine.model.Currency;
import com.alphaxine.model.Vendor;
import com.alphaxine.model.VendorType;
import com.alphaxine.service.VendorService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/vendor")
@RequiredArgsConstructor
public class VendorController {

    private final VendorService vendorService;
    private final com.alphaxine.service.ErpIntegrationService erpIntegrationService;

    @PostMapping("/create")
    public ResponseEntity<Vendor> createVendor(@RequestBody Vendor vendor) {
        return ResponseEntity.ok(vendorService.createVendor(vendor));
    }

    @PostMapping("/types")
    public ResponseEntity<VendorType> addVendorType(@RequestBody VendorType vendorType) {
        return ResponseEntity.ok(vendorService.addVendorType(vendorType));
    }

    @PostMapping("/countries")
    public ResponseEntity<Country> addCountry(@RequestBody Country country) {
        return ResponseEntity.ok(vendorService.addCountry(country));
    }

    @PostMapping("/currencies")
    public ResponseEntity<Currency> addCurrency(@RequestBody Currency currency) {
        return ResponseEntity.ok(vendorService.addCurrency(currency));
    }

    @GetMapping("/types")
    public ResponseEntity<List<VendorType>> getVendorTypes() {
        return ResponseEntity.ok(vendorService.getVendorTypes());
    }

    @GetMapping("/countries")
    public ResponseEntity<List<Country>> getCountries() {
        return ResponseEntity.ok(vendorService.getCountries());
    }

    @GetMapping("/currencies")
    public ResponseEntity<List<Currency>> getCurrencies() {
        return ResponseEntity.ok(vendorService.getCurrencies());
    }

    @PostMapping("/upload")
    public ResponseEntity<Map<String, Object>> uploadVendor(@RequestBody Map<String, Object> vendorData) {
        return ResponseEntity.ok(vendorService.uploadVendor(vendorData));
    }

    @GetMapping("/my-change-requests")
    public ResponseEntity<List<Vendor>> getMyChangeRequests(@RequestParam String username) {
        return ResponseEntity.ok(vendorService.getMyChangeRequests(username));
    }

    @GetMapping("/change-requests/all")
    public ResponseEntity<List<Vendor>> getAllChangeRequests() {
        return ResponseEntity.ok(vendorService.getAllChangeRequests());
    }

    @GetMapping("/approved-list")
    public ResponseEntity<List<ApprovedVendor>> getApprovedVendors() {
        return ResponseEntity.ok(vendorService.getApprovedVendors());
    }

    @GetMapping("/list")
    public ResponseEntity<List<Vendor>> getVendorList() {
        return ResponseEntity.ok(vendorService.getVendorList());
    }

    @PutMapping("/{id}/status")
    public ResponseEntity<Vendor> updateStatus(@PathVariable Long id, @RequestParam String status) {
        return ResponseEntity.ok(vendorService.updateStatus(id, status));
    }

    @PostMapping("/request/{vendorNumber}/approve")
    public ResponseEntity<Map<String, Object>> approveVendorRequest(@PathVariable String vendorNumber) {
        return ResponseEntity.ok(vendorService.updateStatusByVendorNumber(vendorNumber, "APPROVED"));
    }

    @PostMapping("/request/{vendorNumber}/reject")
    public ResponseEntity<Map<String, Object>> rejectVendorRequest(@PathVariable String vendorNumber) {
        return ResponseEntity.ok(vendorService.updateStatusByVendorNumber(vendorNumber, "REJECTED"));
    }

    @PostMapping("/sync-from-erp")
    public ResponseEntity<Map<String, Object>> syncFromErp() {
        try {
            List<Vendor> synced = erpIntegrationService.syncVendorsFromErp();
            return ResponseEntity.ok(Map.of("success", true, "message", "Synced " + synced.size() + " vendors from ERP"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    @PostMapping("/sync-to-erp")
    public ResponseEntity<Map<String, Object>> syncToErp() {
        try {
            erpIntegrationService.syncVendorsToErp();
            return ResponseEntity.ok(Map.of("success", true, "message", "Pushed vendors to ERP"));
        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }
}

