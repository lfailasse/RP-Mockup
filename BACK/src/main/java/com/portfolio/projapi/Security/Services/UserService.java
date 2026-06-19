package com.portfolio.projapi.Security.Services;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import com.portfolio.projapi.Security.Models.User;
import com.portfolio.projapi.Security.Models.UserDTO;
import com.portfolio.projapi.Security.Repositories.UserRepository;

@Service
public class UserService {

    @Autowired
    private UserRepository userRepository;

    private BCryptPasswordEncoder passEncoder() {
        return new BCryptPasswordEncoder();
    }

    public String resetPass(String password){
        return passEncoder().encode(password);
    }

    public User createUser(User user) {

        User fUser = (User) userRepository.findByUsername(user.getUsername().toLowerCase());

        if (fUser != null) {
            throw new RuntimeException("Usuário já existente");
        }
        user.setPassword(passEncoder().encode(user.getPassword()));
        user.setUsername(user.getUsername().toLowerCase());
        return userRepository.save(user);
    }

    public List<User> findAll() {
        return userRepository.findAll();
    }

    public UserDTO findAccount(String username) throws Exception {
        UserDTO finalUser = new UserDTO();
        User fUser = (User) userRepository.findByUsername(username.toLowerCase());
        if (fUser != null) {
                finalUser.setId(fUser.getId());
                finalUser.setName(fUser.getName());
                finalUser.setRole(fUser.getRole());
                finalUser.setUsername(fUser.getUsername());
                finalUser.setProject(fUser.getProject());
            return finalUser;
        } else {
            throw new Exception("Usuário não encontrado");
        }
    }
}
