package com.portfolio.projapi.Security.Controllers;

import java.io.UnsupportedEncodingException;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.ArrayList;
import java.util.List;
import java.util.UUID;

import javax.servlet.http.HttpServletRequest;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.web.bind.annotation.*;

import com.auth0.jwt.interfaces.DecodedJWT;
import com.portfolio.projapi.LogService.CustomLog;
import com.portfolio.projapi.Models.EntityVersion;
import com.portfolio.projapi.Security.DTOs.LoginResponseDTO;
import com.portfolio.projapi.Security.Models.RefreshRequest;
import com.portfolio.projapi.Security.Models.RefreshToken;
import com.portfolio.projapi.Security.Models.TokenResponse;
import com.portfolio.projapi.Security.Models.User;
import com.portfolio.projapi.Security.Models.UserDTO;
import com.portfolio.projapi.Security.Repositories.RefreshTokenRepository;
import com.portfolio.projapi.Security.Repositories.UserRepository;
import com.portfolio.projapi.Security.Services.TokenService;
import com.portfolio.projapi.Security.Services.UserService;
import com.portfolio.projapi.Services.EmailSenderService;

import jakarta.mail.internet.AddressException;
import jakarta.mail.internet.InternetAddress;

@CrossOrigin
@RequestMapping(value = "/user")
@RestController
public class UserController {

    @Autowired
    private EmailSenderService emailSenderService;

    @Autowired
    private UserService userService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private TokenService tokenService;

    @Autowired
    private RefreshTokenRepository refreshTokenRepository;

    @Autowired
    private AuthenticationManager authenticationManager;

    @GetMapping()
    public List<UserDTO> findAll() {
        List<UserDTO> userDTOs = new ArrayList<>();
        List<User> users = userRepository.findAll();

        for (User cUser : users) {
            UserDTO userDTO = new UserDTO();
            userDTO.setId(cUser.getId());
            userDTO.setName(cUser.getName());
            userDTO.setRole(cUser.getRole());
            userDTO.setUsername(cUser.getUsername());
            userDTO.setDepartment(cUser.getDepartment());
            userDTOs.add(userDTO);
        }

        return userDTOs;
    }

    @GetMapping(value = "/{username}")
    public UserDTO findByUsername(@PathVariable String username) throws Exception {
        return userService.findAccount(username.toLowerCase());
    }

    @GetMapping(value = "/id")
    public UUID findByToken(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new RuntimeException("Token de autorização ausente ou inválido");
        }
        String token = authHeader.replace("Bearer ", "");

        DecodedJWT jwt = tokenService.validate(token);
        String username = jwt.getSubject();

        User user = (User) userRepository.findByUsername(username);
        return user.getId();
    }

    @CustomLog(desc = "Login")
    @PostMapping(value = "/login")
    public ResponseEntity<LoginResponseDTO> login(@RequestBody User cUser) {

        var authToken = new UsernamePasswordAuthenticationToken(
                cUser.getUsername().toLowerCase(),
                cUser.getPassword());

        var auth = authenticationManager.authenticate(authToken);

        String username = auth.getName();
        User principal = (User) userRepository.findByUsername(username);

        String token = tokenService.generateLoginToken(principal);
        String refresh = tokenService.generateRefreshToken(principal);

        RefreshToken entity = new RefreshToken();
        entity.setToken(refresh);
        entity.setUsername(principal.getUsername());
        entity.setExpiresAt(Instant.now().plus(7, ChronoUnit.DAYS));
        entity.setRevoked(false);

        refreshTokenRepository.save(entity);

        return ResponseEntity.ok(
                new LoginResponseDTO(
                        token,
                        refresh,
                        principal.getName(),
                        principal.getRole(),
                        principal.getDepartment(),
                        principal.getProject()));
    }

    @PostMapping(value = "/reset")
    public void resetAccount(@RequestBody String encodedEmail)
            throws AddressException, UnsupportedEncodingException {

        String email = java.net.URLDecoder.decode(encodedEmail, StandardCharsets.UTF_8.name());
        email = email.replace("=", "");

        User user = userRepository.findByEmail(email);

        if (user != null) {
            InternetAddress internetAdr = new InternetAddress(user.getEmail());
            internetAdr.validate();

            emailSenderService.resetPassword(user.getEmail());
        }
    }

    @PutMapping(value = "/reset/{token}")
    public User resetPassword(@PathVariable String token, @RequestBody String password) {

        DecodedJWT jwt = tokenService.validate(token);

        if (!TokenService.TYPE_RESET.equals(
                jwt.getClaim(TokenService.CLAIM_TYPE).asString())) {
            throw new RuntimeException("Token inválido para reset");
        }

        String username = jwt.getSubject();

        User user = (User) userRepository.findByUsername(username);

        user.setPassword(userService.resetPass(password));

        return userRepository.save(user);
    }

    @PostMapping("/refresh")
    public ResponseEntity<TokenResponse> refresh(@RequestBody RefreshRequest body) {

        String refreshToken = body.refreshToken();

        DecodedJWT jwt = tokenService.validate(refreshToken);

        if (!TokenService.TYPE_REFRESH.equals(
                jwt.getClaim(TokenService.CLAIM_TYPE).asString())) {
            throw new RuntimeException("Tipo de token inválido");
        }

        RefreshToken tokenEntity = refreshTokenRepository
                .findByToken(refreshToken)
                .orElseThrow(() -> new RuntimeException("Refresh não encontrado"));

        if (tokenEntity.isRevoked()) {
            throw new RuntimeException("Refresh revogado");
        }

        if (tokenEntity.getExpiresAt().isBefore(Instant.now())) {
            throw new RuntimeException("Refresh expirado");
        }

        User user = (User) userRepository.findByUsername(jwt.getSubject());

        String newAccess = tokenService.generateLoginToken(user);

        return ResponseEntity.ok(new TokenResponse(newAccess));
    }

    @GetMapping("/reset/valid")
    public User validPasswordToken(@RequestParam String token) {

        DecodedJWT jwt = tokenService.validate(token);

        if (!TokenService.TYPE_RESET.equals(
                jwt.getClaim(TokenService.CLAIM_TYPE).asString())) {
            return null;
        }

        return (User) userRepository.findByUsername(jwt.getSubject());
    }

    @GetMapping(value = "/version")
    public Boolean getVersion(HttpServletRequest request) {

        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            throw new RuntimeException("Token de autorização ausente ou inválido");
        }
        String token = authHeader.replace("Bearer ", "");
        DecodedJWT jwt = tokenService.validate(token);

        User user = (User) userRepository.findByUsername(jwt.getSubject());

        EntityVersion entityVersion = new EntityVersion();

        if (user.getSystemVersion() != null &&
                entityVersion.getVersionNumber().equals(user.getSystemVersion())) {
            return true;
        }

        user.setSystemVersion(entityVersion.getVersionNumber());
        userRepository.save(user);

        return false;
    }

    @PostMapping()
    public User createUser(@RequestBody User user) {
        return userService.createUser(user);
    }
}
