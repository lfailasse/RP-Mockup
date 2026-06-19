package com.portfolio.projapi.Repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.portfolio.projapi.Models.EntityRubrica;

public interface RubricaRepository extends JpaRepository<EntityRubrica, Integer> {
    
}
