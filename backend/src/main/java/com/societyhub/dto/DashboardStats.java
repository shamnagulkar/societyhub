package com.societyhub.dto;

import lombok.*;

import java.util.HashMap;
import java.util.Map;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class DashboardStats {
    private long totalComplaints;
    private long pendingComplaints;
    private long resolvedComplaints;
    private long totalBills;
    private long pendingBills;
    private long paidBills;
    private long totalNotices;
    private long totalVisitors;
    private long pendingVisitors;
    private long checkedInVisitors;
    private long totalResidents;
    private Map<String, Long> complaintsByCategory;
    private Map<String, Long> complaintsByStatus;
}
