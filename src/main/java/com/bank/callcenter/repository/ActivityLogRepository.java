package com.bank.callcenter.repository;

import com.bank.callcenter.entity.ActivityLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ActivityLogRepository extends JpaRepository<ActivityLog, Integer> {
    // Standart log kayıtları için temel JpaRepository metotları yeterlidir.
}