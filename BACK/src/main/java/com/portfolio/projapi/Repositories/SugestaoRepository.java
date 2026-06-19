package com.portfolio.projapi.Repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.portfolio.projapi.Models.EntitySugestao;

public interface SugestaoRepository extends JpaRepository<EntitySugestao, Integer> {
}
