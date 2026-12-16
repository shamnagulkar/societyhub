package com.societyhub.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ComplaintRequest {

    @NotBlank(message = "Title is required")
    @Size(min = 5, max = 100, message = "Title must be 5-100 characters")
    private String title;

    @NotBlank(message = "Description is required")
    private String description;

    @NotBlank(message = "Category is required")
    private String category; // PLUMBING, ELECTRICAL, CLEANING, SECURITY, OTHER

    private String priority; // LOW, MEDIUM, HIGH — defaults to MEDIUM
}
