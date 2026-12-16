package com.societyhub.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class RegisterSocietyRequest {

    // --- Society details ---
    @NotBlank(message = "Society name is required")
    @Size(min = 3, max = 100, message = "Society name must be between 3 and 100 characters")
    private String societyName;

    @NotBlank(message = "Address is required")
    private String address;

    @NotBlank(message = "City is required")
    private String city;

    @NotBlank(message = "State is required")
    private String state;

    private Integer totalFlats;

    private String contactPhone;

    // --- Admin account ---
    @NotBlank(message = "Your name is required")
    @Size(min = 2, max = 50, message = "Name must be between 2 and 50 characters")
    private String adminName;

    @NotBlank(message = "Email is required")
    @Email(message = "Email should be valid")
    private String adminEmail;

    @NotBlank(message = "Password is required")
    @Size(min = 6, max = 100, message = "Password must be at least 6 characters")
    private String adminPassword;

    // Optional: the admin may or may not live in the society
    private String adminFlatNo;
}
