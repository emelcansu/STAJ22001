package com.bank.callcenter.controller;

import com.bank.callcenter.entity.CustomerApplication;
import com.bank.callcenter.service.CustomerApplicationService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/applications")
@RequiredArgsConstructor
public class CustomerApplicationController {

    private final CustomerApplicationService applicationService;

    // 1. Yeni Müşteri/Kredi Başvurusu Alımı
    @PostMapping
    public ResponseEntity<CustomerApplication> createApplication(@RequestBody CustomerApplication application) {
        return ResponseEntity.ok(applicationService.createApplication(application));
    }

    // 2. Başvuru Durumunu Güncelleme (Completed olduğunda otomatik Customers tablosuna aktarır)
    @PutMapping("/{applicationId}/status")
    public ResponseEntity<CustomerApplication> updateApplicationStatus(
            @PathVariable Integer applicationId,
            @RequestParam String status,
            @RequestParam Integer actionUserId) {
        return ResponseEntity.ok(applicationService.updateApplicationStatus(applicationId, status, actionUserId));
    }

    // 3. Duruma Göre Başvuruları Listeleme
    @GetMapping("/status/{status}")
    public ResponseEntity<List<CustomerApplication>> getApplicationsByStatus(@PathVariable String status) {
        return ResponseEntity.ok(applicationService.getApplicationsByStatus(status));
    }

    // 4. ID'ye Göre Başvuru Detayı Getirme
    @GetMapping("/{applicationId}")
    public ResponseEntity<CustomerApplication> getApplicationById(@PathVariable Integer applicationId) {
        return ResponseEntity.ok(applicationService.getApplicationById(applicationId));
    }
}