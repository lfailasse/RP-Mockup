package com.portfolio.projapi.Security.Repositories;

import java.util.UUID;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.security.core.userdetails.UserDetails;

import com.portfolio.projapi.Security.Models.User;

public interface UserRepository extends JpaRepository<User, UUID> {

    UserDetails findByUsername(String username);

    User findByEmail(String email);

}
