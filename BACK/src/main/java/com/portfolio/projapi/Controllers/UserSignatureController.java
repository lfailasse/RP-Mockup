package com.portfolio.projapi.Controllers;

import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.image.BufferedImage;
import java.io.ByteArrayInputStream;
import java.io.ByteArrayOutputStream;
import java.io.IOException;
import java.util.Optional;
import java.util.UUID;

import javax.imageio.ImageIO;
import javax.servlet.http.HttpServlet;
import javax.servlet.http.HttpServletResponse;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.lang.NonNull;
import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.portfolio.projapi.Models.UserSignature;
import com.portfolio.projapi.Repositories.UserSignatureRepository;

import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.GetMapping;

@RequestMapping(value = "/user/signature")
@RestController
public class UserSignatureController {

    @Autowired
    public UserSignatureRepository userSignatureRepository;

    @PostMapping()
    public UserSignature postSignature(@RequestParam("file") @NonNull MultipartFile signature,
            @RequestParam @NonNull UUID userid) throws IOException {

        UserSignature userSignature = new UserSignature();
        userSignature.setUsignatureid(userid);
        userSignature.setUsignatureimg(signature.getBytes());

        return userSignatureRepository.save(userSignature);

    }

    @GetMapping()
    public void findSignature(@RequestParam @NonNull UUID id, HttpServletResponse response) throws Exception {

        Optional<UserSignature> userSignature = userSignatureRepository.findById(id);

        if (userSignature.isEmpty()) {
            throw new Exception("Erro ao encontrar a assinatura");

        } else {

            byte[] img = convertToJpg(userSignature.get().getUsignatureimg());
            response.setContentType("image/jpg");
            response.getOutputStream().write(img);

        }
    }

    public byte[] convertToJpg(byte[] imageData) throws IOException {

        BufferedImage originalImage = ImageIO.read(new ByteArrayInputStream(imageData));

        BufferedImage newImage = new BufferedImage(originalImage.getWidth(), originalImage.getHeight(),
                BufferedImage.TYPE_INT_RGB);

        Graphics2D g = newImage.createGraphics();
        g.drawImage(originalImage, 0, 0, Color.WHITE, null);
        g.dispose();

        ByteArrayOutputStream outputStream = new ByteArrayOutputStream();
        ImageIO.write(newImage, "jpg", outputStream);
        return outputStream.toByteArray();
    }

}