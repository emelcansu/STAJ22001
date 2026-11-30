package com.bank.callcenter.repository;

import com.bank.callcenter.entity.ProcessDefinition;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ProcessDefinitionRepository
        extends JpaRepository<ProcessDefinition, Integer> {

    @EntityGraph(attributePaths = "steps")
    List<ProcessDefinition> findAllByOrderByCategoryAscNameAsc();

    @EntityGraph(attributePaths = "steps")
    @Query("SELECT p FROM ProcessDefinition p WHERE p.id = :id")
    Optional<ProcessDefinition> findByIdWithSteps(
            @Param("id") Integer id
    );

    boolean existsByNameIgnoreCase(String name);
}