package com.portfolio.projapi.Repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.portfolio.projapi.Models.EntityMensagemChamado;

public interface MensagemChamadoRepository extends JpaRepository<EntityMensagemChamado, Integer> {
}
