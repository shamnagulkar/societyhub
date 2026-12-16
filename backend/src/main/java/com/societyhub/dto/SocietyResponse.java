package com.societyhub.dto;

import com.societyhub.entity.Society;
import lombok.*;

import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class SocietyResponse {
    private Long id;
    private String name;
    private String address;
    private String city;
    private String state;
    private Integer totalFlats;
    private String contactPhone;
    private String registrationCode;
    private Long memberCount;
    private LocalDateTime createdAt;

    public static SocietyResponse from(Society s) {
        return from(s, 0L);
    }

    public static SocietyResponse from(Society s, long memberCount) {
        return SocietyResponse.builder()
                .id(s.getId())
                .name(s.getName())
                .address(s.getAddress())
                .city(s.getCity())
                .state(s.getState())
                .totalFlats(s.getTotalFlats())
                .contactPhone(s.getContactPhone())
                .registrationCode(s.getRegistrationCode())
                .memberCount(memberCount)
                .createdAt(s.getCreatedAt())
                .build();
    }
}
