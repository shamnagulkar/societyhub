package com.societyhub.controller;

import com.societyhub.dto.VisitorRequest;
import com.societyhub.dto.VisitorResponse;
import com.societyhub.service.VisitorService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.web.PageableDefault;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.net.URI;

@RestController
@RequestMapping("/visitors")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Visitors", description = "Visitor entry/exit management")
public class VisitorController {

    private final VisitorService visitorService;

    @PostMapping
    @Operation(summary = "Log a new visitor (security guard or resident)")
    public ResponseEntity<VisitorResponse> create(@Valid @RequestBody VisitorRequest request) {
        VisitorResponse resp = visitorService.createVisitor(request);
        return ResponseEntity.created(URI.create("/api/visitors/" + resp.getId())).body(resp);
    }

    @GetMapping
    @Operation(summary = "List visitors (all or my flat)")
    public ResponseEntity<Page<VisitorResponse>> list(@PageableDefault(size = 10) Pageable pageable,
                                                       @RequestParam(required = false) String mine) {
        if ("true".equals(mine)) {
            return ResponseEntity.ok(visitorService.getMyVisitors(pageable));
        }
        return ResponseEntity.ok(visitorService.getAllVisitors(pageable));
    }

    @PostMapping("/{id}/approve")
    @Operation(summary = "Approve a pending visitor")
    public ResponseEntity<VisitorResponse> approve(@PathVariable Long id) {
        return ResponseEntity.ok(visitorService.approve(id));
    }

    @PostMapping("/{id}/check-in")
    @Operation(summary = "Check-in an approved visitor")
    public ResponseEntity<VisitorResponse> checkIn(@PathVariable Long id) {
        return ResponseEntity.ok(visitorService.checkIn(id));
    }

    @PostMapping("/{id}/check-out")
    @Operation(summary = "Check-out a checked-in visitor")
    public ResponseEntity<VisitorResponse> checkOut(@PathVariable Long id) {
        return ResponseEntity.ok(visitorService.checkOut(id));
    }

    @PostMapping("/{id}/reject")
    @Operation(summary = "Reject a pending visitor")
    public ResponseEntity<VisitorResponse> reject(@PathVariable Long id) {
        return ResponseEntity.ok(visitorService.reject(id));
    }
}
