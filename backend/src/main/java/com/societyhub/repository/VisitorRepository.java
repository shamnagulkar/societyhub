package com.societyhub.repository;

import com.societyhub.entity.Visitor;
import com.societyhub.entity.VisitorStatus;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface VisitorRepository extends JpaRepository<Visitor, Long> {
    Page<Visitor> findBySocietyIdOrderByCreatedAtDesc(Long societyId, Pageable pageable);
    Page<Visitor> findBySocietyIdAndVisitingFlatOrderByCreatedAtDesc(Long societyId, String flatNo, Pageable pageable);
    List<Visitor> findBySocietyId(Long societyId);
    long countBySocietyId(Long societyId);
    long countBySocietyIdAndStatus(Long societyId, VisitorStatus status);
    List<Visitor> findTop5BySocietyIdOrderByCreatedAtDesc(Long societyId);
}
