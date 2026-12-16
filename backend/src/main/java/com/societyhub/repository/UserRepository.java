package com.societyhub.repository;

import com.societyhub.entity.Role;
import com.societyhub.entity.User;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmail(String email);
    boolean existsByEmail(String email);
    List<User> findBySocietyIdOrderByCreatedAtDesc(Long societyId);
    long countBySocietyId(Long societyId);
    long countBySocietyIdAndRole(Long societyId, Role role);
    Optional<User> findBySocietyIdAndFlatNoIgnoreCase(Long societyId, String flatNo);
}
