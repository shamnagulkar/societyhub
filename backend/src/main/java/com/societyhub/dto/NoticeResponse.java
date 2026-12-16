package com.societyhub.dto;

import com.societyhub.entity.Notice;
import lombok.*;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Getter
@Setter
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class NoticeResponse {
    private Long id;
    private String title;
    private String content;
    private String category;
    private Boolean pinned;
    private Long postedById;
    private String postedByName;
    private LocalDateTime createdAt;
    private LocalDate expiryDate;

    public static NoticeResponse from(Notice n) {
        return NoticeResponse.builder()
                .id(n.getId())
                .title(n.getTitle())
                .content(n.getContent())
                .category(n.getCategory())
                .pinned(n.getPinned())
                .postedById(n.getPostedBy().getId())
                .postedByName(n.getPostedBy().getName())
                .createdAt(n.getCreatedAt())
                .expiryDate(n.getExpiryDate())
                .build();
    }
}
