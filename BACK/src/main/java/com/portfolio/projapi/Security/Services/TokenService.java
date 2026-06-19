package com.portfolio.projapi.Security.Services;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Date;
import java.util.UUID;

import org.springframework.stereotype.Service;

import com.auth0.jwt.JWT;
import com.auth0.jwt.algorithms.Algorithm;
import com.auth0.jwt.exceptions.JWTVerificationException;
import com.auth0.jwt.interfaces.DecodedJWT;
import com.portfolio.projapi.Security.Models.User;

@Service
public class TokenService {

    public static final String ISSUER = "rp-api";

    public static final String CLAIM_TYPE = "type";
    public static final String TYPE_LOGIN = "LOGIN";
    public static final String TYPE_RESET = "RESET";
    public static final String TYPE_REFRESH = "REFRESH";

    private final RSAKeyProvider keyProvider;

    public TokenService(RSAKeyProvider keyProvider) {
        this.keyProvider = keyProvider;
    }

    public String generateLoginToken(User user) {
        return generate(
                user.getUsername().toLowerCase(),
                TYPE_LOGIN,
                15,
                ChronoUnit.MINUTES);
    }

    public String generateResetToken(User user) {
        return generate(
                user.getUsername().toLowerCase(),
                TYPE_RESET,
                1,
                ChronoUnit.HOURS);
    }

    private String generate(String subject, String type, long amount, ChronoUnit unit) {
        try {
            Algorithm algorithm = Algorithm.RSA256(
                    keyProvider.getPublicKey(),
                    keyProvider.getPrivateKey());

            Instant now = Instant.now();

            return JWT.create()
                    .withIssuer(ISSUER)
                    .withSubject(subject)
                    .withClaim(CLAIM_TYPE, type)
                    .withJWTId(UUID.randomUUID().toString())
                    .withIssuedAt(Date.from(now))
                    .withExpiresAt(Date.from(now.plus(amount, unit)))
                    .sign(algorithm);

        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar token", e);
        }
    }

    public String generateRefreshToken(User user) {
        try {
            Algorithm algorithm = Algorithm.RSA256(
                    keyProvider.getPublicKey(),
                    keyProvider.getPrivateKey());

            return JWT.create()
                    .withIssuer("rp-api")
                    .withSubject(user.getUsername())
                    .withClaim(CLAIM_TYPE, TYPE_REFRESH)
                    .withIssuedAt(new Date())
                    .withExpiresAt(
                            Date.from(Instant.now().plus(7, ChronoUnit.DAYS)))
                    .withJWTId(UUID.randomUUID().toString())
                    .sign(algorithm);

        } catch (Exception e) {
            throw new RuntimeException("Erro ao gerar refresh token", e);
        }
    }

    public DecodedJWT validate(String token) {
        Algorithm algorithm = Algorithm.RSA256(
                keyProvider.getPublicKey(),
                null);

        return JWT.require(algorithm)
                .withIssuer(ISSUER)
                .build()
                .verify(token);
    }
}
