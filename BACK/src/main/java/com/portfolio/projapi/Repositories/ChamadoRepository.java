package com.portfolio.projapi.Repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.portfolio.projapi.Models.EntityChamado;

public interface ChamadoRepository extends JpaRepository<EntityChamado, Integer> {

    @Query("SELECT c FROM EntityChamado c WHERE c.autor = ?1 ORDER BY c.id DESC")
    List<EntityChamado> findByAutor(String autor);

    @Query("SELECT c FROM EntityChamado c WHERE c.setorDestino = ?1 ORDER BY c.id DESC")
    List<EntityChamado> findBySetorDestino(String setor);

    @Query("SELECT c FROM EntityChamado c ORDER BY c.id DESC")
    List<EntityChamado> findAllOrdered();
}
