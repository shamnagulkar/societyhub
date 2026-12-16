package com.societyhub.config;

import com.societyhub.entity.*;
import com.societyhub.repository.*;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Slf4j
@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final SocietyRepository societyRepository;
    private final UserRepository userRepository;
    private final ComplaintRepository complaintRepository;
    private final NoticeRepository noticeRepository;
    private final MaintenanceBillRepository billRepository;
    private final VisitorRepository visitorRepository;
    private final PasswordEncoder passwordEncoder;

    @Override
    @Transactional
    public void run(String... args) {
        if (userRepository.count() > 0) {
            log.info("Database already has {} users, skipping seed data", userRepository.count());
            return;
        }

        String defaultPassword = passwordEncoder.encode("password123");

        // ---- Demo society ----
        Society society = Society.builder()
                .name("Green Valley Residency")
                .address("12 MG Road, Indiranagar")
                .city("Bengaluru")
                .state("Karnataka")
                .totalFlats(120)
                .contactPhone("9876543210")
                .registrationCode("GVR-2026")
                .build();
        society = societyRepository.save(society);

        // ---- Society admin + members ----
        User admin = createUser("Rajesh Kumar", "admin@greenval.com", defaultPassword, null, "9876543210", Role.SOCIETY_ADMIN, society);
        User priya = createUser("Priya Sharma", "priya@greenval.com", defaultPassword, "A-102", "9876543211", Role.MEMBER, society);
        User amit = createUser("Amit Verma", "amit@greenval.com", defaultPassword, "B-201", "9876543212", Role.MEMBER, society);
        User sneha = createUser("Sneha Patel", "sneha@greenval.com", defaultPassword, "B-202", "9876543213", Role.MEMBER, society);
        User rohit = createUser("Rohit Singh", "rohit@greenval.com", defaultPassword, "C-301", "9876543214", Role.MEMBER, society);

        // ---- Complaints ----
        createComplaint(priya, society, "Water leakage in bathroom",
                "There is continuous water leakage from the ceiling of the master bathroom since yesterday.",
                "PLUMBING", ComplaintPriority.HIGH, ComplaintStatus.IN_PROGRESS,
                "Plumber scheduled for tomorrow 10 AM.", 3);
        createComplaint(amit, society, "Lift not working in B-wing",
                "The B-wing lift stops between floors 2 and 3 and makes a grinding noise.",
                "ELECTRICAL", ComplaintPriority.HIGH, ComplaintStatus.PENDING, null, 2);
        createComplaint(sneha, society, "Street lights not working",
                "Three street lights near the club house are off, the parking area is very dark at night.",
                "ELECTRICAL", ComplaintPriority.MEDIUM, ComplaintStatus.RESOLVED,
                "Bulbs replaced by the maintenance team.", 8);
        createComplaint(rohit, society, "Garbage not collected since Monday",
                "The garbage bins in C-wing are overflowing, collection has been irregular this week.",
                "CLEANING", ComplaintPriority.LOW, ComplaintStatus.PENDING, null, 1);

        // ---- Notices ----
        createNotice(admin, society, "Diwali Celebration — 12th November",
                "Dear members, the Diwali celebration will be held at the club house lawn on 12th November from 6 PM. "
                        + "Cultural programmes followed by dinner. Please collect passes from the society office.",
                "FESTIVAL", true, LocalDate.of(2026, 11, 20));
        createNotice(admin, society, "Annual General Body Meeting",
                "The AGM for the financial year 2026-27 will be conducted on 30th November at 10 AM in the community hall. "
                        + "Kindly confirm your attendance with the society office.",
                "MEETING", false, LocalDate.of(2026, 11, 30));
        createNotice(admin, society, "Water Supply Interruption",
                "Water supply will remain interrupted on Saturday from 9 AM to 2 PM due to tank cleaning. "
                        + "Please store water in advance.",
                "MAINTENANCE", false, LocalDate.of(2026, 11, 15));
        createNotice(admin, society, "New Security Agency Onboarded",
                "We have onboarded a new security agency at the main gate. Please cooperate with the new guards and "
                        + "ensure your visitors are pre-approved on the app.",
                "GENERAL", false, null);

        // ---- Maintenance bills (Oct paid, Nov pending) ----
        createBill(society, priya, "A-102", 10, 2026, "1500", "500", "300", "0", BillStatus.PAID, 12);
        createBill(society, priya, "A-102", 11, 2026, "1500", "500", "300", "0", BillStatus.PENDING, null);
        createBill(society, amit, "B-201", 10, 2026, "1800", "500", "300", "0", BillStatus.PAID, 10);
        createBill(society, amit, "B-201", 11, 2026, "1800", "500", "300", "0", BillStatus.PENDING, null);
        createBill(society, sneha, "B-202", 10, 2026, "1500", "500", "0", "0", BillStatus.PAID, 9);
        createBill(society, sneha, "B-202", 11, 2026, "1500", "500", "0", "0", BillStatus.PENDING, null);
        createBill(society, rohit, "C-301", 11, 2026, "2000", "600", "300", "200", BillStatus.PENDING, null);

        // ---- Visitors ----
        createVisitor(society, priya, "Flipkart Courier", "9123456780", "A-102", "DELIVERY",
                VisitorStatus.CHECKED_OUT, admin, "KA01AB1234", 26, 2);
        createVisitor(society, amit, "Ramesh (Plumber)", "9812345670", "B-201", "SERVICE_PROVIDER",
                VisitorStatus.APPROVED, admin, null, 1, 0);
        createVisitor(society, priya, "Anil Gupta (Guest)", "9898989898", "A-102", "GUEST",
                VisitorStatus.PENDING, null, "KA05XY9876", 0, 0);
        createVisitor(society, rohit, "Cable TV Technician", "9765432109", "C-301", "SERVICE_PROVIDER",
                VisitorStatus.CHECKED_IN, admin, null, 4, 0);

        log.info("Seed data loaded: society '{}' (code GVR-2026), 1 admin + 4 members, sample complaints/notices/bills/visitors. "
                + "Default password for all: password123", society.getName());
    }

    private User createUser(String name, String email, String encodedPassword, String flatNo, String phone, Role role, Society society) {
        User user = User.builder()
                .name(name)
                .email(email)
                .password(encodedPassword)
                .flatNo(flatNo)
                .phone(phone)
                .role(role)
                .society(society)
                .build();
        return userRepository.save(user);
    }

    private void createComplaint(User user, Society society, String title, String description,
                                 String category, ComplaintPriority priority, ComplaintStatus status,
                                 String response, int daysAgo) {
        Complaint complaint = Complaint.builder()
                .title(title)
                .description(description)
                .category(category)
                .priority(priority)
                .status(status)
                .response(response)
                .user(user)
                .society(society)
                .flatNo(user.getFlatNo() != null ? user.getFlatNo() : "ADMIN")
                .build();
        if (status == ComplaintStatus.RESOLVED) {
            complaint.setResolvedAt(LocalDateTime.now().minusDays(Math.max(daysAgo - 2, 0)));
        }
        complaintRepository.save(complaint);
    }

    private void createNotice(User admin, Society society, String title, String content,
                              String category, boolean pinned, LocalDate expiryDate) {
        Notice notice = Notice.builder()
                .title(title)
                .content(content)
                .category(category)
                .pinned(pinned)
                .postedBy(admin)
                .society(society)
                .expiryDate(expiryDate)
                .build();
        noticeRepository.save(notice);
    }

    private void createBill(Society society, User member, String flatNo, int month, int year,
                            String maintenance, String sinking, String parking, String other,
                            BillStatus status, Integer daysAgoPaid) {
        MaintenanceBill bill = MaintenanceBill.builder()
                .user(member)
                .society(society)
                .flatNo(flatNo)
                .month(month)
                .year(year)
                .amount(new BigDecimal(maintenance).add(new BigDecimal(sinking))
                        .add(new BigDecimal(parking)).add(new BigDecimal(other)))
                .maintenanceCharge(new BigDecimal(maintenance))
                .sinkingFund(new BigDecimal(sinking))
                .parkingCharge(new BigDecimal(parking))
                .otherCharges(new BigDecimal(other))
                .dueDate(LocalDate.of(year, month, 15))
                .status(status)
                .build();
        if (status == BillStatus.PAID) {
            bill.setPaidAt(LocalDateTime.now().minusDays(daysAgoPaid != null ? daysAgoPaid : 0));
            bill.setPaymentMethod("UPI");
            bill.setTransactionId("TXN" + System.nanoTime() % 100000000000L);
        }
        billRepository.save(bill);
    }

    private void createVisitor(Society society, User host, String name, String phone, String visitingFlat,
                               String purpose, VisitorStatus status, User approvedBy, String vehicleNumber,
                               int hoursAgoCreated, int hoursAgoCheckIn) {
        Visitor visitor = Visitor.builder()
                .name(name)
                .phone(phone)
                .visitingFlat(visitingFlat)
                .host(host)
                .society(society)
                .purpose(purpose)
                .status(status)
                .approvedBy(approvedBy)
                .vehicleNumber(vehicleNumber)
                .build();
        if (status == VisitorStatus.CHECKED_IN || status == VisitorStatus.CHECKED_OUT) {
            visitor.setCheckInTime(LocalDateTime.now().minusHours(hoursAgoCheckIn + hoursAgoCreated));
        }
        if (status == VisitorStatus.CHECKED_OUT) {
            visitor.setCheckOutTime(LocalDateTime.now().minusHours(Math.max(hoursAgoCheckIn - 2, 0)));
        }
        visitorRepository.save(visitor);
    }
}
