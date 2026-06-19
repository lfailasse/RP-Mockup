package com.portfolio.projapi.Repositories;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import com.portfolio.projapi.Models.EntityRPItems;

public interface RPItemsRepository extends JpaRepository<EntityRPItems, Integer> {
    
    public EntityRPItems findByid(Integer id);

}
