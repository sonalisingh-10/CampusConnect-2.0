package com.campusconnect.controller;

import com.campusconnect.dto.CommissionResponse;
import com.campusconnect.service.CommissionService;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/commissions")
public class CommissionController {

    private final CommissionService commissionService;

    public CommissionController(CommissionService commissionService) {
        this.commissionService = commissionService;
    }

    @GetMapping("/{id}")
    public CommissionResponse getCommissionById(
            @PathVariable Long id) {

        return commissionService.getCommissionById(id);
    }

    @GetMapping
    public List<CommissionResponse> getAllCommissions() {

        return commissionService.getAllCommissions();
    }

    @PutMapping("/{id}/paid")
    public CommissionResponse markAsPaid(
            @PathVariable Long id) {

        return commissionService.markAsPaid(id);
    }
}