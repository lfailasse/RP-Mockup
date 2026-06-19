package com.portfolio.projapi.Metabase;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import io.jsonwebtoken.SignatureAlgorithm;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.web.bind.annotation.*;

import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.util.Map;
import java.util.Date;

@RestController
@RequestMapping("/api/metabase")
@CrossOrigin(origins = "*")
public class MetabaseController {

    @Value("${metabase.embed.secret}")
    private String secret;

    @GetMapping("/dashboard/{id}")
    public Map<String, String> getDashboard(@PathVariable int id) {

        Instant now = Instant.now();
        Instant exp = now.plusSeconds(300);

        String token = Jwts.builder()
                .claim("resource", Map.of("dashboard", id))
                .claim("params", Map.of())
                .setExpiration(Date.from(exp))
                .signWith(
                        Keys.hmacShaKeyFor(secret.getBytes(StandardCharsets.UTF_8)),
                        SignatureAlgorithm.HS256
                )
                .compact();

        String metabaseHost = System.getenv().getOrDefault("METABASE_HOST", "http://localhost:3000");
        String url = metabaseHost + "/metabase/embed/dashboard/"
                + token
                + "#bordered=false&titled=false";

        return Map.of("url", url);
    }
}