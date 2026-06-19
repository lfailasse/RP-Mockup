package com.portfolio.projapi.Exceptions;

import com.portfolio.projapi.LogService.CustomLogService;
import com.portfolio.projapi.Models.EntityRP;
import com.portfolio.projapi.Repositories.RPRepository;
import com.portfolio.projapi.Security.Models.User;
import com.portfolio.projapi.Security.Repositories.UserRepository;
import com.portfolio.projapi.Security.Services.TokenService;

import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;

import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.util.Date;

import javax.servlet.http.HttpServletRequest;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @Autowired
    private CustomLogService logService;

    @Autowired
    private TokenService tokenService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private RPRepository rpRepository;

    @ExceptionHandler(NFException.class)
    public ResponseEntity<String> handleNFException(NFException ex, HttpServletRequest request) throws ParseException {

        AuthUserInfo authUserInfo = getAuthenticatedUserInfo();

        EntityRP entityRP = rpRepository.findTopByOrderByCountDesc();
        String newRPID = "";

        SimpleDateFormat newdate = new SimpleDateFormat("dd/MM/yyyy");
        SimpleDateFormat date = new SimpleDateFormat("yyyyMM");

        if (entityRP != null) {
            String cDate = date.format(newdate.parse(entityRP.getDatapagamento()));
            long count = entityRP.getCount() + 1;
            newRPID = "RP" + cDate.concat("-" + count);
        } else {
            long count = 1;
            String cDate = date.format(new Date());
            newRPID = "RP" + cDate.concat("-" + count);
        }

        logService.log(
                "Erro ao criar RP",
                !newRPID.equals("") ? newRPID : "N/A",
                authUserInfo.getUsername(),
                authUserInfo.getName(),
                ex.getMessage(),
                null
        );

        return ResponseEntity.status(HttpStatus.BAD_REQUEST).body(ex.getMessage());
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<String> handleMaxUpload(MaxUploadSizeExceededException ex, HttpServletRequest request) {

        AuthUserInfo authUserInfo = getAuthenticatedUserInfo();

        logService.log(
                "Arquivo ou junção de arquivos maior ou igual a 10GB",
                "N/A",
                authUserInfo.getUsername(),
                authUserInfo.getName(),
                ex.getMessage(),
                null
        );

        return ResponseEntity.status(HttpStatus.PAYLOAD_TOO_LARGE)
                .body("Arquivo ou junção de arquivos muito grande (máximo de 10GB)");
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<String> handleAllExceptions(Exception ex, HttpServletRequest request) {

        if (request.getAttribute("erro_logado") == null) {
            request.setAttribute("erro_logado", true);

            AuthUserInfo authUserInfo = getAuthenticatedUserInfo();

            String errorMsg = ex.getMessage();
            if (errorMsg != null && errorMsg.length() > 250) errorMsg = errorMsg.substring(0, 247) + "...";

            logService.log(
                    "Erro encontrado",
                    "N/A",
                    authUserInfo.getUsername(),
                    authUserInfo.getName(),
                    errorMsg,
                    null
            );

            request.setAttribute("javax.servlet.error.exception", ex);
        }

        return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR)
                .body("Ocorreu um erro inesperado: " + ex.getMessage());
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

        if (principal instanceof String) {
            String username = (String) principal;

            if ("anonymousUser".equals(username)) {
                return new AuthUserInfo("anonymous", "Usuário não autenticado");
            }

            return new AuthUserInfo(username, username);
        }

        return new AuthUserInfo("unknown", "Usuário desconhecido");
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