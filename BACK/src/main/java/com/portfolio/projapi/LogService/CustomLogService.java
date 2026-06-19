package com.portfolio.projapi.LogService;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

@Service
public class CustomLogService {

    @Autowired
    private LogRepository logRepository;

    public void log(String action, String rp, String user, String name, String error, String ActionHistory){
        SystemLog systemLog = new SystemLog();

        systemLog.setAction(action);
        systemLog.setRp(rp);
        systemLog.setUser(user);
        systemLog.setUserName(name);
        systemLog.setError(error);
        systemLog.setActionHistory(ActionHistory);

        logRepository.save(systemLog);
    }

}
