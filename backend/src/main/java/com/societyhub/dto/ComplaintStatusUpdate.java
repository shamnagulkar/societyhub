package com.societyhub.dto;

import jakarta.validation.constraints.NotBlank;
import lombok.*;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ComplaintStatusUpdate {

    @NotBlank(message = "Status is required")
    private String status; // PENDING, IN_PROGRESS, RESOLVED, CANCELLED

    private String response;
}
