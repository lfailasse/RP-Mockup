package com.portfolio.projapi.Models;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.Table;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "sugestoes_respostas")
public class EntitySugestaoResposta {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "resposta_id")
    private Integer id;

    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "sugestao_id")
    private EntitySugestao sugestao;

    @Column(name = "resposta_autor")
    private String autor;

    @Column(name = "resposta_autor_nome")
    private String autorNome;

    @Column(name = "resposta_data")
    private String dataCriacao;

    @Column(name = "resposta_conteudo", columnDefinition = "TEXT")
    private String conteudo;

    @Column(name = "resposta_is_admin")
    private boolean admin;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public EntitySugestao getSugestao() { return sugestao; }
    public void setSugestao(EntitySugestao sugestao) { this.sugestao = sugestao; }

    public String getAutor() { return autor; }
    public void setAutor(String autor) { this.autor = autor; }

    public String getAutorNome() { return autorNome; }
    public void setAutorNome(String autorNome) { this.autorNome = autorNome; }

    public String getDataCriacao() { return dataCriacao; }
    public void setDataCriacao(String dataCriacao) { this.dataCriacao = dataCriacao; }

    public String getConteudo() { return conteudo; }
    public void setConteudo(String conteudo) { this.conteudo = conteudo; }

    public boolean isAdmin() { return admin; }
    public void setAdmin(boolean admin) { this.admin = admin; }
}
