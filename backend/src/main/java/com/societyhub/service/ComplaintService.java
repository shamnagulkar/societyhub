package com.societyhub.service;

import com.societyhub.dto.ComplaintRequest;
import com.societyhub.dto.ComplaintResponse;
import com.societyhub.dto.ComplaintStatusUpdate;
import com.societyhub.entity.*;
import com.societyhub.exception.BadRequestException;
import com.societyhub.exception.ResourceNotFoundException;
import com.societyhub.repository.ComplaintRepository;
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
public class ComplaintService {

    private final ComplaintRepository complaintRepository;
    private final SecurityUtils securityUtils;

    @Transactional
    public ComplaintResponse createComplaint(ComplaintRequest request) {
        User user = securityUtils.getCurrentUser();

        ComplaintPriority priority = ComplaintPriority.MEDIUM;
        if (request.getPriority() != null && !request.getPriority().isBlank()) {
            try {
                priority = ComplaintPriority.valueOf(request.getPriority().toUpperCase());
            } catch (IllegalArgumentException e) {
                throw new BadRequestException("Invalid priority. Must be LOW, MEDIUM, or HIGH");
            }
        }

        String flatNo = (user.getFlatNo() != null && !user.getFlatNo().isBlank())
                ? user.getFlatNo()
                : "ADMIN";

        Complaint complaint = Complaint.builder()
                .title(request.getTitle())
                .description(request.getDescription())
                .category(request.getCategory().toUpperCase())
                .priority(priority)
                .status(ComplaintStatus.PENDING)
                .user(user)
                .society(user.getSociety())
                .flatNo(flatNo)
                .build();

        Complaint saved = complaintRepository.save(complaint);
        log.info("Complaint #{} created by user {}", saved.getId(), user.getEmail());
        return ComplaintResponse.from(saved);
    }

    public Page<ComplaintResponse> getAllComplaints(Pageable pageable) {
        Long societyId = securityUtils.getCurrentSocietyId();
        return complaintRepository.findBySocietyIdOrderByCreatedAtDesc(societyId, pageable)
                .map(ComplaintResponse::from);
    }

    public Page<ComplaintResponse> getMyComplaints(Pageable pageable) {
        User user = securityUtils.getCurrentUser();
        return complaintRepository
                .findBySocietyIdAndUserIdOrderByCreatedAtDesc(user.getSociety().getId(), user.getId(), pageable)
                .map(ComplaintResponse::from);
    }

    public ComplaintResponse getComplaintById(Long id) {
        Complaint c = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found with id: " + id));

        User currentUser = securityUtils.getCurrentUser();
        // Members see only their own complaints; society admins see all complaints in their society
        boolean sameSociety = c.getSociety() != null
                && c.getSociety().getId().equals(currentUser.getSociety().getId());
        boolean isSocietyAdmin = Role.SOCIETY_ADMIN.equals(currentUser.getRole());
        if (!sameSociety || (!isSocietyAdmin && !c.getUser().getId().equals(currentUser.getId()))) {
            throw new ResourceNotFoundException("Complaint not found with id: " + id);
        }
        return ComplaintResponse.from(c);
    }

    @Transactional
    public ComplaintResponse updateStatus(Long id, ComplaintStatusUpdate update) {
        User currentUser = securityUtils.getCurrentUser();
        if (!Role.SOCIETY_ADMIN.equals(currentUser.getRole())) {
            throw new BadRequestException("Only the society admin can update complaint status");
        }

        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found with id: " + id));

        if (complaint.getSociety() == null
                || !complaint.getSociety().getId().equals(currentUser.getSociety().getId())) {
            throw new ResourceNotFoundException("Complaint not found with id: " + id);
        }

        ComplaintStatus newStatus;
        try {
            newStatus = ComplaintStatus.valueOf(update.getStatus().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new BadRequestException("Invalid status. Must be PENDING, IN_PROGRESS, RESOLVED, or CANCELLED");
        }

        complaint.setStatus(newStatus);
        if (update.getResponse() != null) {
            complaint.setResponse(update.getResponse());
        }
        if (newStatus == ComplaintStatus.RESOLVED) {
            complaint.setResolvedAt(LocalDateTime.now());
        }

        Complaint saved = complaintRepository.save(complaint);
        log.info("Complaint #{} status updated to {} by {}", saved.getId(), newStatus, currentUser.getEmail());
        return ComplaintResponse.from(saved);
    }

    @Transactional
    public void deleteComplaint(Long id) {
        User currentUser = securityUtils.getCurrentUser();
        Complaint complaint = complaintRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Complaint not found with id: " + id));

        boolean sameSociety = complaint.getSociety() != null
                && complaint.getSociety().getId().equals(currentUser.getSociety().getId());
        boolean isSocietyAdmin = Role.SOCIETY_ADMIN.equals(currentUser.getRole());

        // Members delete their own; society admins delete any complaint in their society
        if (!sameSociety || (!isSocietyAdmin && !complaint.getUser().getId().equals(currentUser.getId()))) {
            throw new BadRequestException("You can only delete your own complaints");
        }
        complaintRepository.delete(complaint);
        log.info("Complaint #{} deleted by {}", id, currentUser.getEmail());
    }
}
