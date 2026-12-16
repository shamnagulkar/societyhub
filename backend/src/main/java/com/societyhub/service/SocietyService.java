package com.societyhub.service;

import com.societyhub.dto.MemberRequest;
import com.societyhub.dto.MemberResponse;
import com.societyhub.dto.SocietyResponse;
import com.societyhub.entity.Role;
import com.societyhub.entity.Society;
import com.societyhub.entity.User;
import com.societyhub.exception.BadRequestException;
import com.societyhub.exception.ResourceNotFoundException;
import com.societyhub.repository.SocietyRepository;
import com.societyhub.repository.UserRepository;
import com.societyhub.security.SecurityUtils;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Slf4j
@Service
@RequiredArgsConstructor
public class SocietyService {

    private final SocietyRepository societyRepository;
    private final UserRepository userRepository;
    private final SecurityUtils securityUtils;
    private final PasswordEncoder passwordEncoder;

    public SocietyResponse getMySociety() {
        User user = securityUtils.getCurrentUser();
        Society society = user.getSociety();
        if (society == null) {
            throw new ResourceNotFoundException("You are not linked to a society");
        }
        long members = userRepository.countBySocietyId(society.getId());
        return SocietyResponse.from(society, members);
    }

    public List<MemberResponse> listMembers() {
        User admin = requireSocietyAdmin();
        return userRepository.findBySocietyIdOrderByCreatedAtDesc(admin.getSociety().getId())
                .stream()
                .map(MemberResponse::from)
                .collect(Collectors.toList());
    }

    @Transactional
    public MemberResponse addMember(MemberRequest request) {
        User admin = requireSocietyAdmin();

        if (userRepository.existsByEmail(request.getEmail())) {
            throw new BadRequestException("A user with this email already exists");
        }

        User member = User.builder()
                .name(request.getName())
                .email(request.getEmail())
                .password(passwordEncoder.encode(request.getPassword()))
                .flatNo(request.getFlatNo())
                .phone(request.getPhone())
                .role(Role.MEMBER)
                .society(admin.getSociety())
                .build();
        User saved = userRepository.save(member);

        log.info("Member {} (flat {}) added to society {} by {}", saved.getEmail(), saved.getFlatNo(),
                admin.getSociety().getName(), admin.getEmail());
        return MemberResponse.from(saved);
    }

    @Transactional
    public void removeMember(Long memberId) {
        User admin = requireSocietyAdmin();

        User member = userRepository.findById(memberId)
                .orElseThrow(() -> new ResourceNotFoundException("Member not found with id: " + memberId));

        if (!member.getSociety().getId().equals(admin.getSociety().getId())) {
            throw new ResourceNotFoundException("Member not found in your society");
        }
        if (member.getId().equals(admin.getId())) {
            throw new BadRequestException("You cannot remove your own admin account");
        }

        userRepository.delete(member);
        log.info("Member {} removed from society {} by {}", member.getEmail(),
                admin.getSociety().getName(), admin.getEmail());
    }

    private User requireSocietyAdmin() {
        User user = securityUtils.getCurrentUser();
        if (!Role.SOCIETY_ADMIN.equals(user.getRole())) {
            throw new BadRequestException("Only society admins can manage members");
        }
        if (user.getSociety() == null) {
            throw new ResourceNotFoundException("You are not linked to a society");
        }
        return user;
    }
}
