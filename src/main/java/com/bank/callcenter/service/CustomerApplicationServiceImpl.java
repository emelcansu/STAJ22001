package com.bank.callcenter.service;

import com.bank.callcenter.entity.Customer;
import com.bank.callcenter.entity.CustomerApplication;
import com.bank.callcenter.entity.User;
import com.bank.callcenter.entity.ActivityLog;
import com.bank.callcenter.repository.CustomerApplicationRepository;
import com.bank.callcenter.repository.UserRepository;
import com.bank.callcenter.repository.ActivityLogRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Service
@RequiredArgsConstructor
public class CustomerApplicationServiceImpl implements CustomerApplicationService {

    private final CustomerApplicationRepository applicationRepository;
    private final CustomerService customerService;
    private final UserRepository userRepository;
    private final ActivityLogRepository logRepository;

    @Override
    @Transactional
    public CustomerApplication createApplication(CustomerApplication application) {
        application.setApplicationStatus("Pending");
        application.setCreatedAt(LocalDateTime.now());
        return applicationRepository.save(application);
    }

    @Override
    @Transactional
    public CustomerApplication updateApplicationStatus(Integer applicationId, String status, Integer actionUserId) {
        CustomerApplication application = applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Başvuru bulunamadı."));

        User actionUser = userRepository.findById(actionUserId)
                .orElseThrow(() -> new RuntimeException("Kullanıcı bulunamadı."));

        application.setApplicationStatus(status);
        CustomerApplication updatedApplication = applicationRepository.save(application);

        // İş Mantığı: Eğer başvuru Operasyon tarafından onaylandıysa (Completed yapıldıysa),
        // bu kişiyi otomatik olarak gerçek Müşteriler (Customers) tablosuna aktar.
        if ("Completed".equalsIgnoreCase(status)) {
            Customer newCustomer = new Customer();
            newCustomer.setTckn(updatedApplication.getTckn());
            newCustomer.setFirstName(updatedApplication.getFirstName());
            newCustomer.setLastName(updatedApplication.getLastName());
            newCustomer.setEmail(updatedApplication.getEmail());
            newCustomer.setPhoneNumber(updatedApplication.getPhoneNumber());

            customerService.createCustomer(newCustomer);
        }

        // Sistem Logu
        ActivityLog log = new ActivityLog();
        log.setUser(actionUser);
        log.setAction("UPDATE_APPLICATION_STATUS");
        log.setEntityName("CustomerApplication");
        log.setEntityId(updatedApplication.getApplicationId());
        log.setDetails("Müşteri başvurusu durumu güncellendi: " + status);
        logRepository.save(log);

        return updatedApplication;
    }

    @Override
    public List<CustomerApplication> getApplicationsByStatus(String status) {
        return applicationRepository.findByApplicationStatus(status);
    }

    @Override
    public CustomerApplication getApplicationById(Integer applicationId) {
        return applicationRepository.findById(applicationId)
                .orElseThrow(() -> new RuntimeException("Başvuru bulunamadı."));
    }
}