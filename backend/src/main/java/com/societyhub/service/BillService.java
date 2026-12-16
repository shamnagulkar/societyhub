package com.societyhub.service;

import com.societyhub.dto.BillRequest;
import com.societyhub.dto.BillResponse;
import com.societyhub.entity.*;
import com.societyhub.exception.BadRequestException;
import com.societyhub.exception.ResourceNotFoundException;
import com.societyhub.repository.MaintenanceBillRepository;
import com.societyhub.repository.UserRepository;
import com.societyhub.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class BillService {

    private final MaintenanceBillRepository billRepository;
    private final UserRepository userRepository;
    private final SecurityUtils securityUtils;

    @Transactional
    public BillResponse createBill(BillRequest request) {
        User currentUser = securityUtils.getCurrentUser();
        if (!Role.SOCIETY_ADMIN.equals(currentUser.getRole())) {
            throw new BadRequestException("Only the society admin can generate bills");
        }

        User member = userRepository.findById(request.getUserId())
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + request.getUserId()));

        // Data isolation: the billed member must belong to the admin's society
        if (member.getSociety() == null
                || !member.getSociety().getId().equals(currentUser.getSociety().getId())) {
            throw new BadRequestException("That member does not belong to your society");
        }

        if (billRepository.findByUserIdAndMonthAndYear(request.getUserId(), request.getMonth(), request.getYear()).isPresent()) {
            throw new BadRequestException("Bill already exists for " + member.getFlatNo() + " for " + request.getMonth() + "/" + request.getYear());
        }

        BigDecimal maintenance = request.getMaintenanceCharge() != null ? request.getMaintenanceCharge() : BigDecimal.ZERO;
        BigDecimal sinking = request.getSinkingFund() != null ? request.getSinkingFund() : BigDecimal.ZERO;
        BigDecimal parking = request.getParkingCharge() != null ? request.getParkingCharge() : BigDecimal.ZERO;
        BigDecimal other = request.getOtherCharges() != null ? request.getOtherCharges() : BigDecimal.ZERO;
        BigDecimal total = maintenance.add(sinking).add(parking).add(other);

        String flatNo = (request.getFlatNo() != null && !request.getFlatNo().isBlank())
                ? request.getFlatNo()
                : member.getFlatNo();

        MaintenanceBill bill = MaintenanceBill.builder()
                .user(member)
                .society(currentUser.getSociety())
                .flatNo(flatNo)
                .month(request.getMonth())
                .year(request.getYear())
                .amount(total)
                .maintenanceCharge(maintenance)
                .sinkingFund(sinking)
                .parkingCharge(parking)
                .otherCharges(other)
                .dueDate(request.getDueDate() != null ? request.getDueDate() : LocalDate.of(request.getYear(), request.getMonth(), 15))
                .status(BillStatus.PENDING)
                .build();

        MaintenanceBill saved = billRepository.save(bill);
        log.info("Bill #{} created for flat {} ({}/{}) in society {}", saved.getId(), saved.getFlatNo(),
                saved.getMonth(), saved.getYear(), currentUser.getSociety().getName());
        return BillResponse.from(saved);
    }

    public List<BillResponse> getAllBills() {
        Long societyId = securityUtils.getCurrentSocietyId();
        return billRepository.findBySocietyIdOrderByYearDescMonthDesc(societyId).stream()
                .map(BillResponse::from)
                .collect(Collectors.toList());
    }

    public List<BillResponse> getMyBills() {
        User user = securityUtils.getCurrentUser();
        return billRepository.findBySocietyIdAndUserIdOrderByYearDescMonthDesc(user.getSociety().getId(), user.getId()).stream()
                .map(BillResponse::from)
                .collect(Collectors.toList());
    }

    public BillResponse getBillById(Long id) {
        MaintenanceBill bill = billRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bill not found with id: " + id));

        User currentUser = securityUtils.getCurrentUser();
        boolean sameSociety = bill.getSociety() != null
                && bill.getSociety().getId().equals(currentUser.getSociety().getId());
        boolean isSocietyAdmin = Role.SOCIETY_ADMIN.equals(currentUser.getRole());
        if (!sameSociety || (!isSocietyAdmin && !bill.getUser().getId().equals(currentUser.getId()))) {
            throw new ResourceNotFoundException("Bill not found with id: " + id);
        }
        return BillResponse.from(bill);
    }

    @Transactional
    public BillResponse payBill(Long id, String paymentMethod) {
        User currentUser = securityUtils.getCurrentUser();
        MaintenanceBill bill = billRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bill not found with id: " + id));

        if (!bill.getUser().getId().equals(currentUser.getId())) {
            throw new BadRequestException("You can only pay your own bills");
        }
        if (bill.getStatus() == BillStatus.PAID) {
            throw new BadRequestException("Bill is already paid");
        }

        bill.setStatus(BillStatus.PAID);
        bill.setPaidAt(LocalDateTime.now());
        bill.setPaymentMethod(paymentMethod != null ? paymentMethod : "UPI");
        bill.setTransactionId(UUID.randomUUID().toString().substring(0, 12).toUpperCase());

        MaintenanceBill saved = billRepository.save(bill);
        log.info("Bill #{} paid by {}", saved.getId(), currentUser.getEmail());
        return BillResponse.from(saved);
    }

    @Transactional
    public void deleteBill(Long id) {
        User currentUser = securityUtils.getCurrentUser();
        if (!Role.SOCIETY_ADMIN.equals(currentUser.getRole())) {
            throw new BadRequestException("Only the society admin can delete bills");
        }

        MaintenanceBill bill = billRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Bill not found with id: " + id));

        if (bill.getSociety() == null
                || !bill.getSociety().getId().equals(currentUser.getSociety().getId())) {
            throw new ResourceNotFoundException("Bill not found with id: " + id);
        }

        billRepository.delete(bill);
        log.info("Bill #{} deleted by {}", id, currentUser.getEmail());
    }
}
