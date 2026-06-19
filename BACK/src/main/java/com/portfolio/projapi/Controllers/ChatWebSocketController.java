package com.portfolio.projapi.Controllers;

import java.text.SimpleDateFormat;
import java.util.Date;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.handler.annotation.DestinationVariable;
import org.springframework.messaging.handler.annotation.MessageMapping;
import org.springframework.messaging.handler.annotation.SendTo;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Controller;

import com.portfolio.projapi.Models.EntityChamado;
import com.portfolio.projapi.Models.EntityMensagemChamado;
import com.portfolio.projapi.Repositories.ChamadoRepository;
import com.portfolio.projapi.Repositories.MensagemChamadoRepository;
import com.portfolio.projapi.Security.Models.User;
import com.portfolio.projapi.Security.Repositories.UserRepository;

@Controller
public class ChatWebSocketController {

    @Autowired private ChamadoRepository chamadoRepository;
    @Autowired private MensagemChamadoRepository mensagemRepository;
    @Autowired private UserRepository userRepository;
    @Autowired private SimpMessagingTemplate messagingTemplate;

    public static class MessagePayload {
        public String conteudo;
        public String username;
        public String userName;

        public String getConteudo() { return conteudo; }
        public void setConteudo(String conteudo) { this.conteudo = conteudo; }

        public String getUsername() { return username; }
        public void setUsername(String username) { this.username = username; }

        public String getUserName() { return userName; }
        public void setUserName(String userName) { this.userName = userName; }
    }

    public static class MensagemWS {
        public Integer id;
        public String autor;
        public String autorNome;
        public String conteudo;
        public String dataCriacao;
        public boolean doSetor;

        public MensagemWS(EntityMensagemChamado msg) {
            this.id = msg.getId();
            this.autor = msg.getAutor();
            this.autorNome = msg.getAutorNome();
            this.conteudo = msg.getConteudo();
            this.dataCriacao = msg.getDataCriacao();
            this.doSetor = msg.isDoSetor();
        }

        public Integer getId() { return id; }
        public String getAutor() { return autor; }
        public String getAutorNome() { return autorNome; }
        public String getConteudo() { return conteudo; }
        public String getDataCriacao() { return dataCriacao; }
        public boolean isDoSetor() { return doSetor; }
    }

    @MessageMapping("/chamados/{id}/msg")
    @SendTo("/topic/chamados/{id}")
    public MensagemWS enviarMensagem(@DestinationVariable Integer id, MessagePayload msg) {
        EntityChamado chamado = chamadoRepository.findById(id).orElseThrow();
        User user = (User) userRepository.findByUsername(msg.getUsername());

        EntityMensagemChamado m = new EntityMensagemChamado();
        m.setChamado(chamado);
        m.setAutor(user.getUsername());
        m.setAutorNome(user.getName());
        m.setConteudo(msg.getConteudo());
        m.setDataCriacao(new SimpleDateFormat("dd/MM/yyyy HH:mm").format(new Date()));
        m.setDoSetor(user.getDepartment().equals(chamado.getSetorDestino()));
        mensagemRepository.save(m);

        return new MensagemWS(m);
    }
}
