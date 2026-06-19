package com.portfolio.projapi.Repositories;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import com.portfolio.projapi.Models.EntitySugestaoVoto;

public interface SugestaoVotoRepository extends JpaRepository<EntitySugestaoVoto, Integer> {
    Optional<EntitySugestaoVoto> findBySugestaoIdAndUsername(Integer sugestaoId, String username);

    @Modifying
    @Transactional
    @Query("DELETE FROM EntitySugestaoVoto v WHERE v.sugestao.id = :sugestaoId AND v.username = :username")
    void deleteBySugestaoIdAndUsername(@Param("sugestaoId") Integer sugestaoId, @Param("username") String username);
}
