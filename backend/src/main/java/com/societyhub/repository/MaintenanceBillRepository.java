package com.societyhub.repository;

import com.societyhub.entity.BillStatus;
import com.societyhub.entity.MaintenanceBill;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface MaintenanceBillRepository extends JpaRepository<MaintenanceBill, Long> {
    List<MaintenanceBill> findBySocietyIdOrderByYearDescMonthDesc(Long societyId);
    List<MaintenanceBill> findBySocietyIdAndUserIdOrderByYearDescMonthDesc(Long societyId, Long userId);
    List<MaintenanceBill> findBySocietyId(Long societyId);
    long countBySocietyId(Long societyId);
    long countBySocietyIdAndStatus(Long societyId, BillStatus status);
    Optional<MaintenanceBill> findByUserIdAndMonthAndYear(Long userId, Integer month, Integer year);
}
