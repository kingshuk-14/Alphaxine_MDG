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
    private String status;
}
