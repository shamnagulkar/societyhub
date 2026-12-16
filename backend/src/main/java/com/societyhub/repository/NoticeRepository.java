package com.societyhub.repository;

import com.societyhub.entity.Notice;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface NoticeRepository extends JpaRepository<Notice, Long> {
    Page<Notice> findBySocietyIdOrderByPinnedDescCreatedAtDesc(Long societyId, Pageable pageable);
    List<Notice> findBySocietyIdOrderByPinnedDescCreatedAtDesc(Long societyId);
    long countBySocietyId(Long societyId);
    List<Notice> findTop5BySocietyIdOrderByCreatedAtDesc(Long societyId);
}
