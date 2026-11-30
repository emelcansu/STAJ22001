package com.bank.callcenter.repository;

import com.bank.callcenter.entity.Document;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface DocumentRepository extends JpaRepository<Document, Integer> {
    // Talebe ait yüklenmiş tüm dokümanları getirmek için
    List<Document> findByRequest_Id(Integer id);
}