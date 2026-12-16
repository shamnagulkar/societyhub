package com.societyhub.service;

import com.societyhub.dto.NoticeRequest;
import com.societyhub.dto.NoticeResponse;
import com.societyhub.entity.Notice;
import com.societyhub.entity.Role;
import com.societyhub.entity.User;
import com.societyhub.exception.BadRequestException;
import com.societyhub.exception.ResourceNotFoundException;
import com.societyhub.repository.NoticeRepository;
import com.societyhub.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Slf4j
@Service
@RequiredArgsConstructor
public class NoticeService {

    private final NoticeRepository noticeRepository;
    private final SecurityUtils securityUtils;

    @Transactional
    public NoticeResponse createNotice(NoticeRequest request) {
        User user = securityUtils.getCurrentUser();
        if (!Role.SOCIETY_ADMIN.equals(user.getRole())) {
            throw new BadRequestException("Only the society admin can post notices");
        }

        Notice notice = Notice.builder()
                .title(request.getTitle())
                .content(request.getContent())
                .category(request.getCategory().toUpperCase())
                .pinned(request.getPinned() != null ? request.getPinned() : false)
                .postedBy(user)
                .society(user.getSociety())
                .expiryDate(request.getExpiryDate())
                .build();

        Notice saved = noticeRepository.save(notice);
        log.info("Notice #{} posted by {}", saved.getId(), user.getEmail());
        return NoticeResponse.from(saved);
    }

    public Page<NoticeResponse> getAllNotices(Pageable pageable) {
        Long societyId = securityUtils.getCurrentSocietyId();
        return noticeRepository.findBySocietyIdOrderByPinnedDescCreatedAtDesc(societyId, pageable)
                .map(NoticeResponse::from);
    }

    public NoticeResponse getNoticeById(Long id) {
        Notice notice = noticeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notice not found with id: " + id));
        User currentUser = securityUtils.getCurrentUser();
        if (notice.getSociety() == null
                || !notice.getSociety().getId().equals(currentUser.getSociety().getId())) {
            throw new ResourceNotFoundException("Notice not found with id: " + id);
        }
        return NoticeResponse.from(notice);
    }

    @Transactional
    public NoticeResponse updateNotice(Long id, NoticeRequest request) {
        User user = securityUtils.getCurrentUser();
        if (!Role.SOCIETY_ADMIN.equals(user.getRole())) {
            throw new BadRequestException("Only the society admin can update notices");
        }

        Notice notice = noticeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notice not found with id: " + id));

        if (notice.getSociety() == null
                || !notice.getSociety().getId().equals(user.getSociety().getId())) {
            throw new ResourceNotFoundException("Notice not found with id: " + id);
        }

        notice.setTitle(request.getTitle());
        notice.setContent(request.getContent());
        notice.setCategory(request.getCategory().toUpperCase());
        if (request.getPinned() != null) {
            notice.setPinned(request.getPinned());
        }
        notice.setExpiryDate(request.getExpiryDate());

        Notice saved = noticeRepository.save(notice);
        return NoticeResponse.from(saved);
    }

    @Transactional
    public void deleteNotice(Long id) {
        User user = securityUtils.getCurrentUser();
        if (!Role.SOCIETY_ADMIN.equals(user.getRole())) {
            throw new BadRequestException("Only the society admin can delete notices");
        }
        Notice notice = noticeRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Notice not found with id: " + id));

        if (notice.getSociety() == null
                || !notice.getSociety().getId().equals(user.getSociety().getId())) {
            throw new ResourceNotFoundException("Notice not found with id: " + id);
        }

        noticeRepository.delete(notice);
        log.info("Notice #{} deleted by {}", id, user.getEmail());
    }
}
