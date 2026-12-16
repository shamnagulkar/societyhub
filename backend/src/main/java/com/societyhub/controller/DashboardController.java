package com.societyhub.controller;

import com.societyhub.dto.DashboardStats;
import com.societyhub.entity.*;
import com.societyhub.repository.*;
import com.societyhub.security.SecurityUtils;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import lombok.RequiredArgsConstructor;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/dashboard")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Dashboard", description = "Aggregated stats for dashboard (society-scoped)")
public class DashboardController {

    private final ComplaintRepository complaintRepository;
    private final NoticeRepository noticeRepository;
    private final MaintenanceBillRepository billRepository;
    private final VisitorRepository visitorRepository;
    private final UserRepository userRepository;
    private final SecurityUtils securityUtils;

    @GetMapping("/stats")
    @Operation(summary = "Get dashboard stats for my society (Admin sees society-wide, Member sees own)")
    public DashboardStats getStats() {
        User currentUser = securityUtils.getCurrentUser();
        Long societyId = currentUser.getSociety().getId();
        boolean isSocietyAdmin = Role.SOCIETY_ADMIN.equals(currentUser.getRole());

        DashboardStats.DashboardStatsBuilder builder = DashboardStats.builder();

        if (isSocietyAdmin) {
            // Society admin sees stats for their society only
            builder.totalComplaints(complaintRepository.countBySocietyId(societyId))
                    .pendingComplaints(complaintRepository.countBySocietyIdAndStatus(societyId, ComplaintStatus.PENDING))
                    .resolvedComplaints(complaintRepository.countBySocietyIdAndStatus(societyId, ComplaintStatus.RESOLVED))
                    .totalBills(billRepository.countBySocietyId(societyId))
                    .pendingBills(billRepository.countBySocietyIdAndStatus(societyId, BillStatus.PENDING))
                    .paidBills(billRepository.countBySocietyIdAndStatus(societyId, BillStatus.PAID))
                    .totalNotices(noticeRepository.countBySocietyId(societyId))
                    .totalVisitors(visitorRepository.countBySocietyId(societyId))
                    .pendingVisitors(visitorRepository.countBySocietyIdAndStatus(societyId, VisitorStatus.PENDING))
                    .checkedInVisitors(visitorRepository.countBySocietyIdAndStatus(societyId, VisitorStatus.CHECKED_IN))
                    .totalResidents(userRepository.countBySocietyIdAndRole(societyId, Role.MEMBER));

            // Complaints by category
            Map<String, Long> byCategory = new HashMap<>();
            List<Complaint> allComplaints = complaintRepository.findBySocietyId(societyId);
            for (Complaint c : allComplaints) {
                byCategory.merge(c.getCategory(), 1L, Long::sum);
            }
            builder.complaintsByCategory(byCategory);

            // Complaints by status
            Map<String, Long> byStatus = new HashMap<>();
            for (Complaint c : allComplaints) {
                byStatus.merge(c.getStatus().name(), 1L, Long::sum);
            }
            builder.complaintsByStatus(byStatus);
        } else {
            // Member sees own stats within their society
            Long userId = currentUser.getId();
            List<Complaint> myComplaints = complaintRepository
                    .findBySocietyIdAndUserIdOrderByCreatedAtDesc(societyId, userId, org.springframework.data.domain.Pageable.unpaged())
                    .getContent();
            List<MaintenanceBill> myBills = billRepository.findBySocietyIdAndUserIdOrderByYearDescMonthDesc(societyId, userId);
            long societyNotices = noticeRepository.countBySocietyId(societyId);

            Map<String, Long> myStatus = new HashMap<>();
            for (Complaint c : myComplaints) {
                myStatus.merge(c.getStatus().name(), 1L, Long::sum);
            }

            long myPending = myComplaints.stream().filter(c -> c.getStatus() == ComplaintStatus.PENDING).count();
            long myResolved = myComplaints.stream().filter(c -> c.getStatus() == ComplaintStatus.RESOLVED).count();
            long myBillsPending = myBills.stream().filter(b -> b.getStatus() == BillStatus.PENDING).count();
            long myBillsPaid = myBills.stream().filter(b -> b.getStatus() == BillStatus.PAID).count();

            builder.totalComplaints(myComplaints.size())
                    .pendingComplaints(myPending)
                    .resolvedComplaints(myResolved)
                    .totalBills(myBills.size())
                    .pendingBills(myBillsPending)
                    .paidBills(myBillsPaid)
                    .totalNotices(societyNotices)
                    .totalVisitors(0)
                    .pendingVisitors(0)
                    .checkedInVisitors(0)
                    .totalResidents(0)
                    .complaintsByCategory(new HashMap<>())
                    .complaintsByStatus(myStatus);
        }

        return builder.build();
    }
}
