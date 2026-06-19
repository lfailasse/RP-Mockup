package com.portfolio.projapi.Repositories;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;

import com.portfolio.projapi.Models.UserSignature;

public interface UserSignatureRepository extends JpaRepository<UserSignature, UUID>{
    
}
