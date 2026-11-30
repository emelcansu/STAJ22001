package com.bank.callcenter.service;

import com.bank.callcenter.entity.CustomerApplication;
import java.util.List;

public interface CustomerApplicationService {
    CustomerApplication createApplication(CustomerApplication application);
    CustomerApplication updateApplicationStatus(Integer applicationId, String status, Integer actionUserId);
    List<CustomerApplication> getApplicationsByStatus(String status);
    CustomerApplication getApplicationById(Integer applicationId);
}