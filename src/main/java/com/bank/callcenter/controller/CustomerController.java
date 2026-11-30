package com.bank.callcenter.controller;

import com.bank.callcenter.entity.Customer;
import com.bank.callcenter.service.CustomerService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/customers")
@RequiredArgsConstructor
public class CustomerController {

    private final CustomerService customerService;

    @GetMapping
    public ResponseEntity<List<Customer>> getAllCustomers() {
        return ResponseEntity.ok(customerService.getAllCustomers());
    }

    @GetMapping("/{customerId}")
    public ResponseEntity<Customer> getCustomerById(
            @PathVariable Integer customerId) {

        return ResponseEntity.ok(
                customerService.getCustomerById(customerId)
        );
    }

    @GetMapping("/search")
    public ResponseEntity<Customer> searchCustomer(
            @RequestParam(required = false) String tckn,
            @RequestParam(required = false) String phoneNumber) {

        try {
            if (tckn != null && !tckn.isBlank()) {
                return ResponseEntity.ok(
                        customerService.getCustomerByTckn(tckn)
                );
            }

            if (phoneNumber != null && !phoneNumber.isBlank()) {
                return ResponseEntity.ok(
                        customerService.getCustomerByPhoneNumber(phoneNumber)
                );
            }

            return ResponseEntity.badRequest().build();

        } catch (RuntimeException exception) {
            return ResponseEntity.notFound().build();
        }
    }

    @PostMapping
    public ResponseEntity<Customer> createCustomer(
            @RequestBody Customer customer) {

        return ResponseEntity.ok(
                customerService.createCustomer(customer)
        );
    }
}