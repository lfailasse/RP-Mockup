package com.portfolio.projapi.Services;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.mail.MailSender;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.stereotype.Service;

import com.portfolio.projapi.Security.Models.User;
import com.portfolio.projapi.Security.Repositories.UserRepository;
import com.portfolio.projapi.Security.Services.TokenService;

import jakarta.mail.internet.AddressException;
import jakarta.mail.internet.InternetAddress;

@Service
public class EmailSenderService {

    private static final Logger log = LoggerFactory.getLogger(EmailSenderService.class);

    @Autowired
    private TokenService tokenService;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private MailSender mailSender;

    public void resetPassword(String to) {
        SimpleMailMessage message = new SimpleMailMessage();
        String subject = "Redefinição de senha";
        try {
            InternetAddress internetAdr = new InternetAddress(to);
            User user = userRepository.findByEmail(to);
            if (user != null) {
                String token = tokenService.generateResetToken(user);
                String appUrl = System.getenv().getOrDefault("APP_URL", "http://localhost:3000");
                String text = "(Este email é automático, não responda)\n\nPrezado " + user.getName()
                        + ", foi solicitada uma redefinição de senha para o seu usuário dentro do sistema, ignore este email se não tiver efetuado o mesmo.\n\nPara redefinir sua senha, acesse o link abaixo:\n" + appUrl + "/reset/"
                        + token + "\n\nAo redefinir, seu usuário é: " + user.getUsername() + "\n\n\n\nAtenciosamente, equipe RP";
                internetAdr.validate();
                message.setFrom("$(rp-api)");
                message.setTo(to);
                message.setText(text);
                message.setSubject(subject);
                this.mailSender.send(message);
                log.info("Email de reset enviado para {}", to);
            }
        } catch (AddressException e) {
            log.error("Endereço de email inválido: {}", to, e);
        }
    }
}
