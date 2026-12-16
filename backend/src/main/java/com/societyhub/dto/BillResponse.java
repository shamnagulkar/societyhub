package com.societyhub.dto;

import com.societyhub.entity.BillStatus;
import com.societyhub.entity.MaintenanceBill;
import lombok.*;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class BillResponse {
    private Long id;
    private Long userId;
    private String userName;
    private String flatNo;
    private Integer month;
    private Integer year;
    private BigDecimal amount;
    private BigDecimal maintenanceCharge;
    private BigDecimal sinkingFund;
    private BigDecimal parkingCharge;
    private BigDecimal otherCharges;
    private LocalDate dueDate;
    private BillStatus status;
    private LocalDateTime paidAt;
    private String paymentMethod;
    private String transactionId;
    private LocalDateTime createdAt;

    public static BillResponse from(MaintenanceBill b) {
        BigDecimal total = BigDecimal.ZERO;
        if (b.getMaintenanceCharge() != null) total = total.add(b.getMaintenanceCharge());
        if (b.getSinkingFund() != null) total = total.add(b.getSinkingFund());
        if (b.getParkingCharge() != null) total = total.add(b.getParkingCharge());
        if (b.getOtherCharges() != null) total = total.add(b.getOtherCharges());

        return BillResponse.builder()
                .id(b.getId())
                .userId(b.getUser().getId())
                .userName(b.getUser().getName())
                .flatNo(b.getFlatNo())
                .month(b.getMonth())
                .year(b.getYear())
                .amount(total)
                .maintenanceCharge(b.getMaintenanceCharge())
                .sinkingFund(b.getSinkingFund())
                .parkingCharge(b.getParkingCharge())
                .otherCharges(b.getOtherCharges())
                .dueDate(b.getDueDate())
                .status(b.getStatus())
                .paidAt(b.getPaidAt())
                .paymentMethod(b.getPaymentMethod())
                .transactionId(b.getTransactionId())
                .createdAt(b.getCreatedAt())
                .build();
    }
}
