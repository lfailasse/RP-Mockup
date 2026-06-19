package com.portfolio.projapi.LogService;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface LogRepository extends JpaRepository<SystemLog, Integer> {

    List<SystemLog> findAllByRp(String rp);

}
