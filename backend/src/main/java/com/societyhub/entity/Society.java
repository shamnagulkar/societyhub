package com.societyhub.entity;

import jakarta.persistence.*;
import jakarta.validation.constraints.NotBlank;
import lombok.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "societies", uniqueConstraints = {
        @UniqueConstraint(columnNames = "registration_code")
})
@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Society {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false)
    private String name;

    @Column(nullable = false, columnDefinition = "TEXT")
    private String address;

    @NotBlank
    @Column(nullable = false)
    private String city;

    @Column(nullable = false)
    private String state;

    @Column(name = "total_flats")
    private Integer totalFlats;

    @Column(name = "contact_phone")
    private String contactPhone;

    @Column(name = "registration_code", nullable = false, unique = true)
    private String registrationCode;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;
}
