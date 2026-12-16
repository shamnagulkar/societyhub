package com.societyhub.service;

import com.societyhub.dto.AuthResponse;
import com.societyhub.dto.LoginRequest;
import com.societyhub.dto.RegisterSocietyRequest;
import com.societyhub.entity.Role;
import com.societyhub.entity.Society;
import com.societyhub.entity.User;
import com.societyhub.exception.BadRequestException;
import com.societyhub.repository.SocietyRepository;
import com.societyhub.repository.UserRepository;
import com.societyhub.security.CustomUserDetailsService;
import com.societyhub.security.JwtService;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.security.SecureRandom;

@Slf4j
@Service
@RequiredArgsConstructor
public class AuthService {

    private final SocietyRepository societyRepository;
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final CustomUserDetailsService userDetailsService;
    private final SecureRandom random = new SecureRandom();

    @Transactional
    public AuthResponse registerSociety(RegisterSocietyRequest request) {
        if (userRepository.existsByEmail(request.getAdminEmail())) {
            throw new BadRequestException("Email already registered. Try logging in instead.");
        }

        Society society = Society.builder()
                .name(request.getSocietyName())
                .address(request.getAddress())
                .city(request.getCity())
                .state(request.getState())
                .totalFlats(request.getTotalFlats())
                .contactPhone(request.getContactPhone())
                .registrationCode(generateRegistrationCode())
                .build();
        Society savedSociety = societyRepository.save(society);

        User admin = User.builder()
                .name(request.getAdminName())
                .email(request.getAdminEmail())
                .password(passwordEncoder.encode(request.getAdminPassword()))
                .flatNo(request.getAdminFlatNo())
                .phone(request.getContactPhone())
                .role(Role.SOCIETY_ADMIN)
                .society(savedSociety)
                .build();
        User saved = userRepository.save(admin);

        log.info("Society '{}' registered (code {}) by admin {}", savedSociety.getName(),
                savedSociety.getRegistrationCode(), saved.getEmail());

        UserDetails userDetails = userDetailsService.loadUserByUsername(saved.getEmail());
        String token = jwtService.generateToken(userDetails);

        return buildAuthResponse(saved, token);
    }

    public AuthResponse login(LoginRequest request) {
        try {
            authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(request.getEmail(), request.getPassword())
            );
        } catch (BadCredentialsException e) {
            throw new BadCredentialsException("Invalid email or password");
        }

        User user = userRepository.findByEmail(request.getEmail())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        UserDetails userDetails = userDetailsService.loadUserByUsername(user.getEmail());
        String token = jwtService.generateToken(userDetails);

        return buildAuthResponse(user, token);
    }

    private AuthResponse buildAuthResponse(User user, String token) {
        Society society = user.getSociety();
        return AuthResponse.builder()
                .token(token)
                .tokenType("Bearer")
                .userId(user.getId())
                .name(user.getName())
                .email(user.getEmail())
                .role(user.getRole().name())
                .flatNo(user.getFlatNo())
                .societyId(society != null ? society.getId() : null)
                .societyName(society != null ? society.getName() : null)
                .societyCode(society != null ? society.getRegistrationCode() : null)
                .build();
    }

    /**
     * Generates a unique human-friendly registration code like "GVR-4821".
     */
    private String generateRegistrationCode() {
        String letters = "ABCDEFGHJKLMNPQRSTUVWXYZ"; // no I/O to avoid confusion
        String code;
        do {
            StringBuilder sb = new StringBuilder();
            for (int i = 0; i < 3; i++) {
                sb.append(letters.charAt(random.nextInt(letters.length())));
            }
            sb.append('-');
            for (int i = 0; i < 4; i++) {
                sb.append(random.nextInt(10));
            }
            code = sb.toString();
        } while (societyRepository.existsByRegistrationCode(code));
        return code;
    }
}
