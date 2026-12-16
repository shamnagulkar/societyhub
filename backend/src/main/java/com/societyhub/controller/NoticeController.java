package com.societyhub.controller;

import com.societyhub.dto.NoticeRequest;
import com.societyhub.dto.NoticeResponse;
import com.societyhub.service.NoticeService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.net.URI;

@RestController
@RequestMapping("/notices")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Notices", description = "Society notice board")
public class NoticeController {

    private final NoticeService noticeService;

    @PostMapping
    @PreAuthorize("hasRole('SOCIETY_ADMIN')")
    @Operation(summary = "Post a new notice (Society Admin only)")
    public ResponseEntity<NoticeResponse> create(@Valid @RequestBody NoticeRequest request) {
        NoticeResponse resp = noticeService.createNotice(request);
        return ResponseEntity.created(URI.create("/api/notices/" + resp.getId())).body(resp);
    }

    @GetMapping
    @Operation(summary = "Get all notices (pinned first)")
    public ResponseEntity<Page<NoticeResponse>> list(@PageableDefault(size = 10) Pageable pageable) {
        return ResponseEntity.ok(noticeService.getAllNotices(pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a notice by ID")
    public ResponseEntity<NoticeResponse> get(@PathVariable Long id) {
        return ResponseEntity.ok(noticeService.getNoticeById(id));
    }

    @PutMapping("/{id}")
    @PreAuthorize("hasRole('SOCIETY_ADMIN')")
    @Operation(summary = "Update a notice (Society Admin only)")
    public ResponseEntity<NoticeResponse> update(@PathVariable Long id,
                                                  @Valid @RequestBody NoticeRequest request) {
        return ResponseEntity.ok(noticeService.updateNotice(id, request));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SOCIETY_ADMIN')")
    @Operation(summary = "Delete a notice (Society Admin only)")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        noticeService.deleteNotice(id);
        return ResponseEntity.noContent().build();
    }
}
