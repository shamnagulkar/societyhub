package com.societyhub.controller;

import com.societyhub.dto.MemberRequest;
import com.societyhub.dto.MemberResponse;
import com.societyhub.dto.SocietyResponse;
import com.societyhub.service.SocietyService;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.net.URI;
import java.util.List;

@RestController
@RequestMapping("/society")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Society", description = "Society details and member management")
public class SocietyController {

    private final SocietyService societyService;

    @GetMapping
    @Operation(summary = "Get the current user's society details")
    public ResponseEntity<SocietyResponse> mySociety() {
        return ResponseEntity.ok(societyService.getMySociety());
    }

    @GetMapping("/members")
    @PreAuthorize("hasRole('SOCIETY_ADMIN')")
    @Operation(summary = "List all members of my society (Society Admin only)")
    public ResponseEntity<List<MemberResponse>> listMembers() {
        return ResponseEntity.ok(societyService.listMembers());
    }

    @PostMapping("/members")
    @PreAuthorize("hasRole('SOCIETY_ADMIN')")
    @Operation(summary = "Add a member to my society (Society Admin only)")
    public ResponseEntity<MemberResponse> addMember(@Valid @RequestBody MemberRequest request) {
        MemberResponse resp = societyService.addMember(request);
        return ResponseEntity.created(URI.create("/api/society/members/" + resp.getId())).body(resp);
    }

    @DeleteMapping("/members/{id}")
    @PreAuthorize("hasRole('SOCIETY_ADMIN')")
    @Operation(summary = "Remove a member from my society (Society Admin only)")
    public ResponseEntity<Void> removeMember(@PathVariable Long id) {
        societyService.removeMember(id);
        return ResponseEntity.noContent().build();
    }
}
