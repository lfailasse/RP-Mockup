package com.portfolio.projapi.Repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.portfolio.projapi.Models.EntityClasseFinanceira;

public interface ClasseFinanceiraRepository extends JpaRepository<EntityClasseFinanceira, Integer>{
    
}
