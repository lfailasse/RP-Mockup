package com.portfolio.projapi.Controllers;

import java.text.SimpleDateFormat;
import java.util.Date;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import javax.servlet.http.HttpServletRequest;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import com.auth0.jwt.interfaces.DecodedJWT;
import com.portfolio.projapi.Models.EntitySugestao;
import com.portfolio.projapi.Models.EntitySugestaoResposta;
import com.portfolio.projapi.Models.EntitySugestaoVoto;
import com.portfolio.projapi.Repositories.SugestaoRepository;
import com.portfolio.projapi.Repositories.SugestaoRespostaRepository;
import com.portfolio.projapi.Repositories.SugestaoVotoRepository;
import com.portfolio.projapi.Security.Models.User;
import com.portfolio.projapi.Security.Repositories.UserRepository;
import com.portfolio.projapi.Security.Services.TokenService;

@RestController
@RequestMapping(value = "/sugestoes")
public class SugestaoController {

    @Autowired private SugestaoRepository sugestaoRepository;
    @Autowired private SugestaoVotoRepository sugestaoVotoRepository;
    @Autowired private SugestaoRespostaRepository sugestaoRespostaRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private TokenService tokenService;
    @Autowired private HttpServletRequest request;

    private User getCurrentUser() {
        String token = request.getHeader("Authorization").replace("Bearer ", "");
        DecodedJWT jwt = tokenService.validate(token);
        return (User) userRepository.findByUsername(jwt.getSubject());
    }

    public static class RespostaDTO {
        public Integer id;
        public String autor;
        public String autorNome;
        public String dataCriacao;
        public String conteudo;
        public boolean admin;
    }

    public static class SugestaoDTO {
        public Integer id;
        public String titulo;
        public String descricao;
        public String autor;
        public String autorNome;
        public String dataCriacao;
        public long upvotes;
        public long downvotes;
        public String meuVoto;
        public List<RespostaDTO> respostas;
    }

    private RespostaDTO toRespostaDTO(EntitySugestaoResposta r) {
        RespostaDTO dto = new RespostaDTO();
        dto.id = r.getId();
        dto.autor = r.getAutor();
        dto.autorNome = r.getAutorNome();
        dto.dataCriacao = r.getDataCriacao();
        dto.conteudo = r.getConteudo();
        dto.admin = r.isAdmin();
        return dto;
    }

    private SugestaoDTO toDTO(EntitySugestao s, String username) {
        SugestaoDTO dto = new SugestaoDTO();
        dto.id = s.getId();
        dto.titulo = s.getTitulo();
        dto.descricao = s.getDescricao();
        dto.autor = s.getAutor();
        dto.autorNome = s.getAutorNome();
        dto.dataCriacao = s.getDataCriacao();
        dto.upvotes = s.getVotos().stream().filter(v -> "UP".equals(v.getTipo())).count();
        dto.downvotes = s.getVotos().stream().filter(v -> "DOWN".equals(v.getTipo())).count();
        dto.meuVoto = s.getVotos().stream()
                .filter(v -> username.equals(v.getUsername()))
                .map(EntitySugestaoVoto::getTipo)
                .findFirst().orElse(null);
        dto.respostas = s.getRespostas().stream()
                .map(this::toRespostaDTO)
                .collect(Collectors.toList());
        return dto;
    }

    @GetMapping
    public List<SugestaoDTO> findAll() {
        String username = getCurrentUser().getUsername();
        return sugestaoRepository.findAll().stream()
                .map(s -> toDTO(s, username))
                .sorted((a, b) -> Long.compare((b.upvotes - b.downvotes), (a.upvotes - a.downvotes)))
                .collect(Collectors.toList());
    }

    @PostMapping
    public SugestaoDTO criar(@RequestBody EntitySugestao body) {
        User user = getCurrentUser();
        EntitySugestao s = new EntitySugestao();
        s.setTitulo(body.getTitulo());
        s.setDescricao(body.getDescricao());
        s.setAutor(user.getUsername());
        s.setAutorNome(user.getName());
        s.setDataCriacao(new SimpleDateFormat("dd/MM/yyyy").format(new Date()));
        return toDTO(sugestaoRepository.save(s), user.getUsername());
    }

    @PostMapping("/{id}/respostas")
    public SugestaoDTO responder(@PathVariable Integer id, @RequestBody EntitySugestaoResposta body) {
        User user = getCurrentUser();
        EntitySugestao sugestao = sugestaoRepository.findById(id).orElseThrow();
        EntitySugestaoResposta resposta = new EntitySugestaoResposta();
        resposta.setSugestao(sugestao);
        resposta.setAutor(user.getUsername());
        resposta.setAutorNome(user.getName());
        resposta.setConteudo(body.getConteudo());
        resposta.setDataCriacao(new SimpleDateFormat("dd/MM/yyyy HH:mm").format(new Date()));
        resposta.setAdmin("ADMIN".equals(user.getRole()));
        sugestaoRespostaRepository.save(resposta);
        sugestao.getRespostas().add(resposta);
        return toDTO(sugestao, user.getUsername());
    }

    @PatchMapping("/{id}/voto")
    public SugestaoDTO votar(@PathVariable Integer id, @RequestParam String tipo) {
        User user = getCurrentUser();
        EntitySugestao sugestao = sugestaoRepository.findById(id).orElseThrow();
        Optional<EntitySugestaoVoto> existing = sugestaoVotoRepository
                .findBySugestaoIdAndUsername(id, user.getUsername());

        if (existing.isPresent()) {
            EntitySugestaoVoto voto = existing.get();
            if (voto.getTipo().equals(tipo)) {
                sugestaoVotoRepository.deleteBySugestaoIdAndUsername(id, user.getUsername());
                sugestao.getVotos().remove(voto);
            } else {
                voto.setTipo(tipo);
                sugestaoVotoRepository.save(voto);
            }
        } else {
            EntitySugestaoVoto voto = new EntitySugestaoVoto();
            voto.setSugestao(sugestao);
            voto.setUsername(user.getUsername());
            voto.setTipo(tipo);
            sugestaoVotoRepository.save(voto);
            sugestao.getVotos().add(voto);
        }

        return toDTO(sugestao, user.getUsername());
    }
}
