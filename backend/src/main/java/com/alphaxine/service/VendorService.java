package com.alphaxine.service;

import com.alphaxine.model.ApprovedVendor;
import com.alphaxine.model.Country;
import com.alphaxine.model.Currency;
import com.alphaxine.model.Vendor;
import com.alphaxine.model.VendorType;

import java.util.List;
import java.util.Map;

public interface VendorService {
    Vendor createVendor(Vendor vendor);
    VendorType addVendorType(VendorType vendorType);
    Country addCountry(Country country);
    Currency addCurrency(Currency currency);
    List<VendorType> getVendorTypes();
    List<Country> getCountries();
    List<Currency> getCurrencies();
    Map<String, Object> uploadVendor(Map<String, Object> vendorData);
    List<Vendor> getMyChangeRequests(String username);
    List<Vendor> getAllChangeRequests();
    List<ApprovedVendor> getApprovedVendors();
    List<Vendor> getVendorList();
    Vendor updateStatus(Long id, String status);
    Map<String, Object> updateStatusByVendorNumber(String vendorNumber, String status);
}
