package com.societyhub.dto;

import com.societyhub.entity.User;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class MemberResponse {
    private Long id;
    private String name;
    private String email;
    private String flatNo;
    private String phone;
    private String role;
    private LocalDateTime createdAt;

    public static MemberResponse from(User u) {
        return MemberResponse.builder()
                .id(u.getId())
                .name(u.getName())
                .email(u.getEmail())
                .flatNo(u.getFlatNo())
                .phone(u.getPhone())
                .role(u.getRole().name())
                .createdAt(u.getCreatedAt())
                .build();
    }
}
