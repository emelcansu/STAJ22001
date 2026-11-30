package com.bank.callcenter.controller;

import com.bank.callcenter.entity.Request;
import com.bank.callcenter.entity.RequestStatusHistory;
import com.bank.callcenter.service.RequestService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/requests")
@RequiredArgsConstructor
public class RequestController {

    private final RequestService requestService;

    @PostMapping("/create")
    public ResponseEntity<Request> createRequest(
            @RequestBody Request request,
            Authentication authentication) {

        return ResponseEntity.ok(
                requestService.createRequest(
                        request,
                        authentication.getName()
                )
        );
    }

    @GetMapping
    public ResponseEntity<List<Request>> getAllRequests() {
        return ResponseEntity.ok(
                requestService.getAllRequests()
        );
    }

    @GetMapping("/mine")
    public ResponseEntity<List<Request>> getMyRequests(
            Authentication authentication) {

        return ResponseEntity.ok(
                requestService.getMyRequests(
                        authentication.getName()
                )
        );
    }

    @GetMapping("/{requestId}/history")
    public ResponseEntity<List<RequestStatusHistory>> getRequestHistory(
            @PathVariable Integer requestId) {

        return ResponseEntity.ok(
                requestService.getRequestHistory(requestId)
        );
    }

    @PutMapping("/{requestId}/status")
    public ResponseEntity<Request> updateRequestStatus(
            @PathVariable Integer requestId,
            @RequestParam String newStatus,
            @RequestParam(required = false) String notes,
            Authentication authentication) {

        return ResponseEntity.ok(
                requestService.updateRequestStatus(
                        requestId,
                        newStatus,
                        authentication.getName(),
                        notes
                )
        );
    }

    @PutMapping("/{requestId}/assign")
    public ResponseEntity<Request> assignRequest(
            @PathVariable Integer requestId,
            @RequestParam Integer assignToUserId,
            Authentication authentication) {

        return ResponseEntity.ok(
                requestService.assignRequest(
                        requestId,
                        assignToUserId,
                        authentication.getName()
                )
        );
    }

    @GetMapping("/{requestId}")
    public ResponseEntity<Request> getRequestById(
            @PathVariable Integer requestId) {

        return ResponseEntity.ok(
                requestService.getRequestById(requestId)
        );
    }

    @GetMapping("/status/{status}")
    public ResponseEntity<List<Request>> getRequestsByStatus(
            @PathVariable String status) {

        return ResponseEntity.ok(
                requestService.getRequestsByStatus(status)
        );
    }

    @GetMapping("/assigned/{userId}")
    public ResponseEntity<List<Request>> getRequestsByAssignedUser(
            @PathVariable Integer userId) {

        return ResponseEntity.ok(
                requestService.getRequestsByAssignedUser(userId)
        );
    }
}