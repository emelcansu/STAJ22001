package com.bank.callcenter.repository;

import com.bank.callcenter.entity.Request;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface RequestRepository extends JpaRepository<Request, Integer> {

    @EntityGraph(attributePaths = {"customer", "createdBy", "assignedTo"})
    @Query("SELECT r FROM Request r ORDER BY r.createdAt DESC")
    List<Request> findAllWithDetails();

    @EntityGraph(attributePaths = {"customer", "createdBy", "assignedTo"})
    List<Request> findByCreatedBy_UsernameIgnoreCaseOrderByCreatedAtDesc(
            String username
    );

    @EntityGraph(attributePaths = {"customer", "createdBy", "assignedTo"})
    @Query("SELECT r FROM Request r WHERE r.id = :requestId")
    Optional<Request> findByIdWithDetails(
            @Param("requestId") Integer requestId
    );

    List<Request> findByStatus(String status);

    List<Request> findByAssignedTo_Id(Integer userId);

    List<Request> findByCustomer_CustomerId(Integer customerId);
}