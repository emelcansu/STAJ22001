package com.bank.callcenter.repository;

import com.bank.callcenter.entity.RequestStatusHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface RequestStatusHistoryRepository extends JpaRepository<RequestStatusHistory, Integer> {
    // Bir talebin kronolojik tüm durum değişikliklerini çekmek için (SLA Analizi)
    List<RequestStatusHistory> findByRequest_IdOrderByChangedAtDesc(Integer id);
}