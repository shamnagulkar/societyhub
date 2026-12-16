package com.societyhub.repository;

import com.societyhub.entity.Complaint;
import com.societyhub.entity.ComplaintStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ComplaintRepository extends JpaRepository<Complaint, Long> {
    Page<Complaint> findBySocietyIdOrderByCreatedAtDesc(Long societyId, Pageable pageable);
    Page<Complaint> findBySocietyIdAndUserIdOrderByCreatedAtDesc(Long societyId, Long userId, Pageable pageable);
    List<Complaint> findBySocietyId(Long societyId);
    long countBySocietyId(Long societyId);
    long countBySocietyIdAndStatus(Long societyId, ComplaintStatus status);
    List<Complaint> findTop5BySocietyIdOrderByCreatedAtDesc(Long societyId);
}
