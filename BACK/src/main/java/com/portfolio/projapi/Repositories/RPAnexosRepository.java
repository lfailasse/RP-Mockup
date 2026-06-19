package com.portfolio.projapi.Repositories;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.transaction.annotation.Transactional;

import com.portfolio.projapi.Models.EntityRPAnexos;

public interface RPAnexosRepository extends JpaRepository<EntityRPAnexos, Integer> {

    @Query(value = "select * from rpanexos r where r.entityrp_rp_id = ?1 order by coalesce(r.anexo_position, 999999) asc", nativeQuery = true)
    public List<EntityRPAnexos> findAnexosList(String id);

    @Modifying
    @Transactional
    @Query(value = "UPDATE rpanexos SET anexo_item = :data, anexo_type = :type, anexo_originalname = :name, anexo_size = :size WHERE anexo_id = :id", nativeQuery = true)
    void updateAnexoData(@Param("id") Integer id, @Param("data") byte[] data, @Param("type") String type, @Param("name") String name, @Param("size") Long size);

}
