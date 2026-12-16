package com.societyhub.service;

import com.societyhub.dto.VisitorRequest;
import com.societyhub.dto.VisitorResponse;
import com.societyhub.entity.*;
import com.societyhub.exception.BadRequestException;
import com.societyhub.exception.ResourceNotFoundException;
import com.societyhub.repository.UserRepository;
import com.societyhub.repository.VisitorRepository;
import com.societyhub.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;

@Slf4j
@Service
@RequiredArgsConstructor
public class VisitorService {

    private final VisitorRepository visitorRepository;
    private final UserRepository userRepository;
    private final SecurityUtils securityUtils;

    @Transactional
    public VisitorResponse createVisitor(VisitorRequest request) {
        User currentUser = securityUtils.getCurrentUser();
        Long societyId = currentUser.getSociety().getId();

        // Find the host within the same society based on flat number
        User host = userRepository.findBySocietyIdAndFlatNoIgnoreCase(societyId, request.getVisitingFlat())
                .orElse(null);

        Visitor visitor = Visitor.builder()
                .name(request.getName())
                .phone(request.getPhone())
                .visitingFlat(request.getVisitingFlat())
                .host(host)
                .society(currentUser.getSociety())
                .purpose(request.getPurpose().toUpperCase())
                .status(VisitorStatus.PENDING)
                .vehicleNumber(request.getVehicleNumber())
                .build();

        Visitor saved = visitorRepository.save(visitor);
        log.info("Visitor #{} logged for flat {} in society {}", saved.getId(), saved.getVisitingFlat(), societyId);
        return VisitorResponse.from(saved);
    }

    public Page<VisitorResponse> getAllVisitors(Pageable pageable) {
        Long societyId = securityUtils.getCurrentSocietyId();
        return visitorRepository.findBySocietyIdOrderByCreatedAtDesc(societyId, pageable)
                .map(VisitorResponse::from);
    }

    public Page<VisitorResponse> getMyVisitors(Pageable pageable) {
        User user = securityUtils.getCurrentUser();
        return visitorRepository
                .findBySocietyIdAndVisitingFlatOrderByCreatedAtDesc(user.getSociety().getId(), user.getFlatNo(), pageable)
                .map(VisitorResponse::from);
    }

    @Transactional
    public VisitorResponse approve(Long id) {
        User currentUser = requireSocietyAdmin();
        Visitor visitor = getVisitorInMySociety(id);
        visitor.setStatus(VisitorStatus.APPROVED);
        visitor.setApprovedBy(currentUser);
        Visitor saved = visitorRepository.save(visitor);
        log.info("Visitor #{} approved by {}", saved.getId(), currentUser.getEmail());
        return VisitorResponse.from(saved);
    }

    @Transactional
    public VisitorResponse checkIn(Long id) {
        User currentUser = requireSocietyAdmin();
        Visitor visitor = getVisitorInMySociety(id);
        if (visitor.getStatus() != VisitorStatus.APPROVED && visitor.getStatus() != VisitorStatus.PENDING) {
            throw new BadRequestException("Visitor cannot check in from current status: " + visitor.getStatus());
        }
        visitor.setStatus(VisitorStatus.CHECKED_IN);
        visitor.setCheckInTime(LocalDateTime.now());
        if (visitor.getApprovedBy() == null) {
            visitor.setApprovedBy(currentUser);
        }
        Visitor saved = visitorRepository.save(visitor);
        log.info("Visitor #{} checked in", saved.getId());
        return VisitorResponse.from(saved);
    }

    @Transactional
    public VisitorResponse checkOut(Long id) {
        requireSocietyAdmin();
        Visitor visitor = getVisitorInMySociety(id);
        if (visitor.getStatus() != VisitorStatus.CHECKED_IN) {
            throw new BadRequestException("Visitor is not checked in");
        }
        visitor.setStatus(VisitorStatus.CHECKED_OUT);
        visitor.setCheckOutTime(LocalDateTime.now());
        Visitor saved = visitorRepository.save(visitor);
        log.info("Visitor #{} checked out", saved.getId());
        return VisitorResponse.from(saved);
    }

    @Transactional
    public VisitorResponse reject(Long id) {
        User currentUser = requireSocietyAdmin();
        Visitor visitor = getVisitorInMySociety(id);
        visitor.setStatus(VisitorStatus.REJECTED);
        visitor.setApprovedBy(currentUser);
        Visitor saved = visitorRepository.save(visitor);
        return VisitorResponse.from(saved);
    }

    private Visitor getVisitorInMySociety(Long id) {
        User currentUser = securityUtils.getCurrentUser();
        Visitor visitor = visitorRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Visitor not found with id: " + id));
        if (visitor.getSociety() == null
                || !visitor.getSociety().getId().equals(currentUser.getSociety().getId())) {
            throw new ResourceNotFoundException("Visitor not found with id: " + id);
        }
        return visitor;
    }

    private User requireSocietyAdmin() {
        User user = securityUtils.getCurrentUser();
        if (!Role.SOCIETY_ADMIN.equals(user.getRole())) {
            throw new BadRequestException("Only the society admin can manage visitor flow");
        }
        return user;
    }
}
