package com.portfolio.projapi.Repositories;

import org.springframework.data.jpa.repository.JpaRepository;

import com.portfolio.projapi.Models.EntityProjects;

public interface ProjectsRepository extends JpaRepository<EntityProjects, Integer> {
    
}
