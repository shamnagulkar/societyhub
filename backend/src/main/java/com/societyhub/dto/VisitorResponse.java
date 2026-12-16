package com.societyhub.dto;

import com.societyhub.entity.Visitor;
import com.societyhub.entity.VisitorStatus;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class VisitorResponse {
    private Long id;
    private String name;
    private String phone;
    private String visitingFlat;
    private Long hostId;
    private String hostName;
    private String purpose;
    private VisitorStatus status;
    private Long approvedById;
    private String approvedByName;
    private LocalDateTime checkInTime;
    private LocalDateTime checkOutTime;
    private String vehicleNumber;
    private LocalDateTime createdAt;

    public static VisitorResponse from(Visitor v) {
        return VisitorResponse.builder()
                .id(v.getId())
                .name(v.getName())
                .phone(v.getPhone())
                .visitingFlat(v.getVisitingFlat())
                .hostId(v.getHost() != null ? v.getHost().getId() : null)
                .hostName(v.getHost() != null ? v.getHost().getName() : null)
                .purpose(v.getPurpose())
                .status(v.getStatus())
                .approvedById(v.getApprovedBy() != null ? v.getApprovedBy().getId() : null)
                .approvedByName(v.getApprovedBy() != null ? v.getApprovedBy().getName() : null)
                .checkInTime(v.getCheckInTime())
                .checkOutTime(v.getCheckOutTime())
                .vehicleNumber(v.getVehicleNumber())
                .createdAt(v.getCreatedAt())
                .build();
    }
}
