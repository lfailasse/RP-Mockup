package com.portfolio.projapi.Controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.portfolio.projapi.LogService.LogRepository;
import com.portfolio.projapi.LogService.SystemLog;

@RestController
@RequestMapping(value = "/log")
public class LogController {
    
    @Autowired
    private LogRepository logRepository;

    @GetMapping(value = "/{id}")
    public List<SystemLog> getLogbyId(@PathVariable String id){
        return logRepository.findAllByRp(id);
    }

}
