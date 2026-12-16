package com.societyhub.repository;

import com.societyhub.entity.Society;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface SocietyRepository extends JpaRepository<Society, Long> {
    boolean existsByRegistrationCode(String registrationCode);
}
