package com.bank.callcenter.service;

import com.bank.callcenter.entity.Customer;
import java.util.List;

public interface CustomerService {

    Customer createCustomer(Customer customer);

    Customer getCustomerByTckn(String tckn);

    Customer getCustomerByPhoneNumber(String phoneNumber);

    Customer getCustomerById(Integer customerId);

    List<Customer> getAllCustomers();
}