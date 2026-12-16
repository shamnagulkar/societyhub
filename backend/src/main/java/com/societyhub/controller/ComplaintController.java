package com.societyhub.controller;

import com.societyhub.dto.ComplaintRequest;
import com.societyhub.dto.ComplaintResponse;
import com.societyhub.dto.ComplaintStatusUpdate;
import com.societyhub.service.ComplaintService;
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
@RequestMapping("/complaints")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Complaints", description = "File and track complaints")
public class ComplaintController {

    private final ComplaintService complaintService;

    @PostMapping
    @Operation(summary = "File a new complaint (Member or Society Admin)")
    public ResponseEntity<ComplaintResponse> create(@Valid @RequestBody ComplaintRequest request) {
        ComplaintResponse resp = complaintService.createComplaint(request);
        return ResponseEntity.created(URI.create("/api/complaints/" + resp.getId())).body(resp);
    }

    @GetMapping
    @Operation(summary = "Get all complaints in my society (Admin sees all, Member sees only own)")
    public ResponseEntity<Page<ComplaintResponse>> list(@PageableDefault(size = 10) Pageable pageable,
                                                         @RequestParam(required = false) String mine) {
        if ("true".equals(mine)) {
            return ResponseEntity.ok(complaintService.getMyComplaints(pageable));
        }
        return ResponseEntity.ok(complaintService.getAllComplaints(pageable));
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a complaint by ID")
    public ResponseEntity<ComplaintResponse> get(@PathVariable Long id) {
        return ResponseEntity.ok(complaintService.getComplaintById(id));
    }

    @PutMapping("/{id}/status")
    @PreAuthorize("hasRole('SOCIETY_ADMIN')")
    @Operation(summary = "Update complaint status (Society Admin only)")
    public ResponseEntity<ComplaintResponse> updateStatus(@PathVariable Long id,
                                                           @Valid @RequestBody ComplaintStatusUpdate update) {
        return ResponseEntity.ok(complaintService.updateStatus(id, update));
    }

    @DeleteMapping("/{id}")
    @Operation(summary = "Delete a complaint (owner or Society Admin)")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        complaintService.deleteComplaint(id);
        return ResponseEntity.noContent().build();
    }
}
