package com.societyhub.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VisitorRequest {

    @NotBlank(message = "Visitor name is required")
    private String name;

    private String phone;

    @NotBlank(message = "Visiting flat is required")
    private String visitingFlat;

    @NotBlank(message = "Purpose is required")
    private String purpose; // DELIVERY, GUEST, SERVICE_PROVIDER, OTHER

    private String vehicleNumber;
}
