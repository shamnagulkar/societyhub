package com.societyhub.controller;

import com.societyhub.dto.BillRequest;
import com.societyhub.dto.BillResponse;
import com.societyhub.service.BillService;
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
import java.util.Map;

@RestController
@RequestMapping("/bills")
@RequiredArgsConstructor
@SecurityRequirement(name = "bearerAuth")
@Tag(name = "Bills", description = "Maintenance bill generation and payment")
public class BillController {

    private final BillService billService;

    @PostMapping
    @PreAuthorize("hasRole('SOCIETY_ADMIN')")
    @Operation(summary = "Generate a maintenance bill for a resident (Society Admin only)")
    public ResponseEntity<BillResponse> create(@Valid @RequestBody BillRequest request) {
        BillResponse resp = billService.createBill(request);
        return ResponseEntity.created(URI.create("/api/bills/" + resp.getId())).body(resp);
    }

    @GetMapping
    @Operation(summary = "List bills (Secretary: all, Resident: own only)")
    public ResponseEntity<List<BillResponse>> list(@RequestParam(required = false) String mine) {
        if ("true".equals(mine)) {
            return ResponseEntity.ok(billService.getMyBills());
        }
        return ResponseEntity.ok(billService.getAllBills());
    }

    @GetMapping("/{id}")
    @Operation(summary = "Get a bill by ID")
    public ResponseEntity<BillResponse> get(@PathVariable Long id) {
        return ResponseEntity.ok(billService.getBillById(id));
    }

    @PostMapping("/{id}/pay")
    @Operation(summary = "Mark a bill as paid (Resident paying own bill)")
    public ResponseEntity<BillResponse> pay(@PathVariable Long id,
                                             @RequestBody(required = false) Map<String, String> body) {
        String method = body != null ? body.get("paymentMethod") : null;
        return ResponseEntity.ok(billService.payBill(id, method));
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('SOCIETY_ADMIN')")
    @Operation(summary = "Delete a bill (Society Admin only)")
    public ResponseEntity<Void> delete(@PathVariable Long id) {
        billService.deleteBill(id);
        return ResponseEntity.noContent().build();
    }
}
