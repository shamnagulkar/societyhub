package com.societyhub.controller;

import com.societyhub.dto.AuthResponse;
import com.societyhub.dto.LoginRequest;
import com.societyhub.dto.RegisterSocietyRequest;
import com.societyhub.entity.Society;
import com.societyhub.entity.User;
import com.societyhub.repository.UserRepository;
import com.societyhub.service.AuthService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
@Tag(name = "Authentication", description = "Society registration, login and profile endpoints")
public class AuthController {

    private final AuthService authService;
    private final UserRepository userRepository;

    @PostMapping("/register-society")
    @Operation(summary = "Register a new society (creator becomes SOCIETY_ADMIN)")
    public ResponseEntity<AuthResponse> registerSociety(@Valid @RequestBody RegisterSocietyRequest request) {
        return ResponseEntity.ok(authService.registerSociety(request));
    }

    @PostMapping("/login")
    @Operation(summary = "Login with email and password")
    public ResponseEntity<AuthResponse> login(@Valid @RequestBody LoginRequest request) {
        return ResponseEntity.ok(authService.login(request));
    }

    @GetMapping("/me")
    @Operation(summary = "Get current logged-in user's profile (incl. society info)")
    public ResponseEntity<Map<String, Object>> me() {
        Authentication authentication = SecurityContextHolder.getContext().getAuthentication();
        String email = authentication.getName();

        User user = userRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("User not found"));

        Society society = user.getSociety();

        Map<String, Object> profile = new HashMap<>();
        profile.put("id", user.getId());
        profile.put("name", user.getName());
        profile.put("email", user.getEmail());
        profile.put("flatNo", user.getFlatNo());
        profile.put("phone", user.getPhone());
        profile.put("role", user.getRole().name());
        profile.put("createdAt", user.getCreatedAt());
        if (society != null) {
            profile.put("societyId", society.getId());
            profile.put("societyName", society.getName());
            profile.put("societyCode", society.getRegistrationCode());
        }

        return ResponseEntity.ok(profile);
    }
}
