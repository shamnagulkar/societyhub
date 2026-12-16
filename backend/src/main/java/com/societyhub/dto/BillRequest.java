package com.societyhub.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BillRequest {

    @NotNull(message = "User ID is required")
    private Long userId;

    @NotBlank(message = "Flat number is required")
    private String flatNo;

    @NotNull(message = "Month is required (1-12)")
    private Integer month;

    @NotNull(message = "Year is required")
    private Integer year;

    private BigDecimal maintenanceCharge;
    private BigDecimal sinkingFund;
    private BigDecimal parkingCharge;
    private BigDecimal otherCharges;

    @NotNull(message = "Due date is required")
    private LocalDate dueDate;
}
