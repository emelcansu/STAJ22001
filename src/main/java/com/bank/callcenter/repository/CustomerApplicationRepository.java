package com.bank.callcenter.repository;

import com.bank.callcenter.entity.CustomerApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CustomerApplicationRepository extends JpaRepository<CustomerApplication, Integer> {
    // Durumuna göre (Örn: Bekleyen "Pending" yeni başvurular) listelemek için
    List<CustomerApplication> findByApplicationStatus(String status);
}