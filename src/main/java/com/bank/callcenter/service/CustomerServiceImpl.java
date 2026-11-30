package com.bank.callcenter.service;

import com.bank.callcenter.entity.Customer;
import com.bank.callcenter.repository.CustomerRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerServiceImpl implements CustomerService {

    private final CustomerRepository customerRepository;

    @Override
    public Customer createCustomer(Customer customer) {
        // TCKN kontrolü
        if (customerRepository.findByTckn(customer.getTckn()).isPresent()) {
            throw new RuntimeException("Bu TCKN ile kayıtlı bir müşteri zaten var.");
        }
        customer.setCreatedDate(LocalDateTime.now());
        return customerRepository.save(customer);
    }

    @Override
    public Customer getCustomerByTckn(String tckn) {
        return customerRepository.findByTckn(tckn)
                .orElseThrow(() -> new RuntimeException("Müşteri bulunamadı."));
    }

    @Override
    public Customer getCustomerById(Integer customerId) {
        return customerRepository.findById(customerId)
                .orElseThrow(() -> new RuntimeException("Müşteri bulunamadı."));
    }

    @Override
    public List<Customer> getAllCustomers() {
        return customerRepository.findAll();
    }
    @Override
    public Customer getCustomerByPhoneNumber(String phoneNumber) {
        return customerRepository.findByPhoneNumber(phoneNumber)
                .orElseThrow(() -> new RuntimeException("Müşteri bulunamadı."));
    }
}