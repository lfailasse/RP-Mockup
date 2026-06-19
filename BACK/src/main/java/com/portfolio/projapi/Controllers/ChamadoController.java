package com.portfolio.projapi.Controllers;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;

import javax.servlet.http.HttpServletRequest;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.server.ResponseStatusException;

import com.auth0.jwt.interfaces.DecodedJWT;
import com.portfolio.projapi.Models.EntityChamado;
import com.portfolio.projapi.Models.EntityMensagemChamado;
import com.portfolio.projapi.Repositories.ChamadoRepository;
import com.portfolio.projapi.Repositories.MensagemChamadoRepository;
import com.portfolio.projapi.Security.Models.User;
import com.portfolio.projapi.Security.Repositories.UserRepository;
import com.portfolio.projapi.Security.Services.TokenService;

@RestController
@RequestMapping(value = "/chamados")
public class ChamadoController {

    @Autowired private ChamadoRepository chamadoRepository;
    @Autowired private MensagemChamadoRepository mensagemRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private TokenService tokenService;
    @Autowired private HttpServletRequest request;
    @Autowired private SimpMessagingTemplate messagingTemplate;

    private User getCurrentUser() {
        String token = request.getHeader("Authorization").replace("Bearer ", "");
        DecodedJWT jwt = tokenService.validate(token);
        return (User) userRepository.findByUsername(jwt.getSubject());
    }

    private String now() {
        return new SimpleDateFormat("dd/MM/yyyy HH:mm").format(new Date());
    }

    @GetMapping("/todos")
    public List<EntityChamado> getTodos() {
        User user = getCurrentUser();
        if (!"ADMIN".equals(user.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
        return chamadoRepository.findAllOrdered();
    }

    @GetMapping("/meus")
    public List<EntityChamado> getMeus() {
        User user = getCurrentUser();
        return chamadoRepository.findByAutor(user.getUsername());
    }

    @GetMapping("/setor")
    public List<EntityChamado> getDoSetor() {
        User user = getCurrentUser();
        if (user.getProject() != null && user.getProject().contains(":")) {
            return List.of();
        }
        return chamadoRepository.findBySetorDestino(user.getDepartment());
    }

    @GetMapping("/{id}")
    public EntityChamado getById(@PathVariable Integer id) {
        User user = getCurrentUser();
        EntityChamado chamado = chamadoRepository.findById(id).orElseThrow();
        if (!chamado.getAutor().equals(user.getUsername())
                && !chamado.getSetorDestino().equals(user.getDepartment())
                && !"ADMIN".equals(user.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
        return chamado;
    }

    @PostMapping
    public EntityChamado criar(@RequestBody EntityChamado body) {
        User user = getCurrentUser();
        EntityChamado c = new EntityChamado();
        c.setTitulo(body.getTitulo());
        c.setDescricao(body.getDescricao());
        c.setSetorDestino(body.getSetorDestino());
        c.setAutor(user.getUsername());
        c.setAutorNome(user.getName());
        c.setAutorDepartment(user.getDepartment());
        c.setStatus("ABERTO");
        c.setDataCriacao(now());
        c.setDataAtualizacao(now());
        EntityChamado saved = chamadoRepository.save(c);
        messagingTemplate.convertAndSend("/topic/setor/" + saved.getSetorDestino(), saved);
        return saved;
    }

    @PatchMapping("/{id}/assumir")
    public EntityChamado assumir(@PathVariable Integer id) {
        User user = getCurrentUser();
        EntityChamado chamado = chamadoRepository.findById(id).orElseThrow();
        if (!"ABERTO".equals(chamado.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Chamado já foi assumido ou resolvido");
        }
        if (!chamado.getSetorDestino().equals(user.getDepartment()) && !"ADMIN".equals(user.getRole())) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
        chamado.setStatus("ASSUMIDO");
        chamado.setAssumidoPor(user.getUsername());
        chamado.setAssumidoPorNome(user.getName());
        chamado.setDataAtualizacao(now());
        return chamadoRepository.save(chamado);
    }

    @PatchMapping("/{id}/resolver")
    public EntityChamado resolver(@PathVariable Integer id) {
        User user = getCurrentUser();
        EntityChamado chamado = chamadoRepository.findById(id).orElseThrow();
        boolean isAtendente = user.getUsername().equals(chamado.getAssumidoPor());
        boolean isAutor = user.getUsername().equals(chamado.getAutor());
        boolean isAdmin = "ADMIN".equals(user.getRole());
        if (!isAtendente && !isAutor && !isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }
        chamado.setStatus("RESOLVIDO");
        chamado.setDataAtualizacao(now());
        EntityChamado saved = chamadoRepository.save(chamado);
        messagingTemplate.convertAndSend("/topic/chamados/" + id,
                java.util.Map.of("type", "STATUS_UPDATE", "status", "RESOLVIDO"));
        return saved;
    }

    @PostMapping("/{id}/mensagens")
    public EntityChamado enviarMensagem(@PathVariable Integer id, @RequestBody EntityMensagemChamado body) {
        User user = getCurrentUser();
        EntityChamado chamado = chamadoRepository.findById(id).orElseThrow();

        if ("RESOLVIDO".equals(chamado.getStatus())) {
            throw new ResponseStatusException(HttpStatus.CONFLICT, "Chamado já resolvido");
        }

        boolean isAutor = user.getUsername().equals(chamado.getAutor());
        boolean isAssumidor = user.getUsername().equals(chamado.getAssumidoPor());
        boolean isAdmin = "ADMIN".equals(user.getRole());
        boolean isDoSetor = user.getDepartment().equals(chamado.getSetorDestino());

        if (isDoSetor && !isAssumidor && !isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN, "Assuma o chamado antes de responder");
        }
        if (!isAutor && !isAssumidor && !isAdmin) {
            throw new ResponseStatusException(HttpStatus.FORBIDDEN);
        }

        EntityMensagemChamado msg = new EntityMensagemChamado();
        msg.setChamado(chamado);
        msg.setAutor(user.getUsername());
        msg.setAutorNome(user.getName());
        msg.setConteudo(body.getConteudo());
        msg.setDataCriacao(now());
        msg.setDoSetor(isDoSetor || isAdmin);
        mensagemRepository.save(msg);
        chamado.getMensagens().add(msg);
        chamado.setDataAtualizacao(now());
        chamadoRepository.save(chamado);

        return chamadoRepository.findById(id).orElseThrow();
    }
}
