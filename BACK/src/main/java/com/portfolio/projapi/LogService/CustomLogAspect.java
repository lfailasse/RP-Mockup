package com.portfolio.projapi.LogService;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;

import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.reflect.MethodSignature;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.stereotype.Component;

import com.portfolio.projapi.Models.EntityRP;
import com.portfolio.projapi.Repositories.RPRepository;
import com.portfolio.projapi.Security.Models.User;
import com.portfolio.projapi.Security.Repositories.UserRepository;

@Aspect
@Component
public class CustomLogAspect {

    private static final Logger log = LoggerFactory.getLogger(CustomLogAspect.class);

    @Autowired
    private RPRepository rpRepository;

    @Autowired
    private CustomLogService logService;

    @Autowired
    private UserRepository userRepository;

    @Around("@annotation(customLog)")
    public Object logExecution(ProceedingJoinPoint joinPoint, CustomLog customLog) throws Throwable {

        MethodSignature signature = (MethodSignature) joinPoint.getSignature();
        String[] parameterNames = signature.getParameterNames();
        Object[] args = joinPoint.getArgs();
        String rp = "N/A";

        AuthUserInfo authUserInfo = getAuthenticatedUserInfo();

        String descParametro = null;

        for (int i = 0; i < args.length; i++) {
            Object object = args[i];
            String parameterName = parameterNames[i];

            if (object instanceof String s) {
                if ("desc".equals(parameterName) || "reason".equals(parameterName)) {
                    descParametro = s;
                }
            }

            if (object instanceof String s && s.contains("RP20")) {
                rp = s;
            }

            if (customLog.desc().equals("Login") && object instanceof User login) {
                authUserInfo = getUserInfoByUsername(login.getUsername());
            }
        }

        String function = joinPoint.getSignature().getName();

        Object result;

        EntityRP entityRP = rpRepository.findTopByOrderByCountDesc();

        String saveRPId = "";

        if ("saveRP".equals(function)) {
            DateTimeFormatter output = DateTimeFormatter.ofPattern("yyyyMM");

            if (entityRP != null) {
                LocalDate dt = LocalDate.now();
                String cDate = dt.format(output);

                long count = entityRP.getCount() + 1;
                saveRPId = "RP" + cDate + "-" + count;
            } else {
                long count = 1;
                String cDate = LocalDate.now().format(output);
                saveRPId = "RP" + cDate + "-" + count;
            }
        }

        try {
            result = joinPoint.proceed();

            try {
                logService.log(
                        customLog.desc(),
                        "saveRP".equals(function) ? saveRPId : rp,
                        authUserInfo.getUsername(),
                        authUserInfo.getName(),
                        null,
                        descParametro

                );
            } catch (Throwable logError) {
                log.error("Falha ao registrar log normal: {}", logError.getMessage(), logError);
                throw logError;
            }

        } catch (Throwable funcError) {
            log.error("Erro na execução da função anotada com @CustomLog", funcError);
            throw funcError;
        }

        return result;
    }

    private AuthUserInfo getAuthenticatedUserInfo() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();

        if (auth == null || auth.getPrincipal() == null) {
            return new AuthUserInfo("anonymous", "Usuário não autenticado");
        }

        Object principal = auth.getPrincipal();

        if (principal instanceof User) {
            User user = (User) principal;
            return new AuthUserInfo(user.getUsername(), user.getName());
        }

        String username = auth.getName();

        if (username == null || "anonymousUser".equals(username)) {
            return new AuthUserInfo("anonymous", "Usuário não autenticado");
        }

        return getUserInfoByUsername(username);
    }

    private AuthUserInfo getUserInfoByUsername(String username) {
        UserDetails userDetails = userRepository.findByUsername(username);

        if (userDetails instanceof User) {
            User user = (User) userDetails;
            return new AuthUserInfo(user.getUsername(), user.getName());
        }

        return new AuthUserInfo(username, username);
    }

    private static class AuthUserInfo {

        private final String username;
        private final String name;

        public AuthUserInfo(String username, String name) {
            this.username = username;
            this.name = name;
        }

        public String getUsername() {
            return username;
        }

        public String getName() {
            return name;
        }
    }
}