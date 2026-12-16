package com.societyhub.security;

import com.societyhub.entity.Role;
import com.societyhub.entity.Society;
import com.societyhub.entity.User;
import com.societyhub.exception.ResourceNotFoundException;
import com.societyhub.repository.UserRepository;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;

@Component
public class SecurityUtils {

    private final UserRepository userRepository;

    public SecurityUtils(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    public User getCurrentUser() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new ResourceNotFoundException("No authenticated user");
        }
        String email = authentication.getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("User not found: " + email));
    }

    public Long getCurrentUserId() {
        return getCurrentUser().getId();
    }

    public Society getCurrentUserSociety() {
        Society society = getCurrentUser().getSociety();
        if (society == null) {
            throw new ResourceNotFoundException("User is not linked to a society");
        }
        return society;
    }

    public Long getCurrentSocietyId() {
        return getCurrentUserSociety().getId();
    }

    public boolean isSocietyAdmin() {
        return Role.SOCIETY_ADMIN.equals(getCurrentUser().getRole());
    }

    public boolean isPlatformAdmin() {
        return Role.ADMIN.equals(getCurrentUser().getRole());
    }
}
