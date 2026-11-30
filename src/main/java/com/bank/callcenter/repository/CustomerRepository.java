package com.bank.callcenter.repository;

import com.bank.callcenter.entity.Customer;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface CustomerRepository extends JpaRepository<Customer, Integer> {

    Optional<Customer> findByTckn(String tckn);

    Optional<Customer> findByPhoneNumber(String phoneNumber);
}