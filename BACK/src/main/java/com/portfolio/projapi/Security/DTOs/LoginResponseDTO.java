package com.portfolio.projapi.Security.DTOs;

public record LoginResponseDTO(String token, String RefreshToken, String name, String role, String department, String project) {

}
