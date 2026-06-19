package com.portfolio.projapi.Models;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import javax.persistence.CascadeType;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.FetchType;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.OneToMany;
import javax.persistence.Table;

import org.hibernate.annotations.BatchSize;

@Entity
@Table(name = "sugestoes")
public class EntitySugestao {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "sugestao_id")
    private Integer id;

    @Column(name = "sugestao_titulo")
    private String titulo;

    @Column(name = "sugestao_descricao", columnDefinition = "TEXT")
    private String descricao;

    @Column(name = "sugestao_autor")
    private String autor;

    @Column(name = "sugestao_autor_nome")
    private String autorNome;

    @Column(name = "sugestao_data")
    private String dataCriacao;

    @OneToMany(mappedBy = "sugestao", cascade = CascadeType.ALL, fetch = FetchType.EAGER)
    private List<EntitySugestaoVoto> votos = new ArrayList<>();

    @OneToMany(mappedBy = "sugestao", cascade = CascadeType.ALL)
    @BatchSize(size = 50)
    private Set<EntitySugestaoResposta> respostas = new HashSet<>();

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public String getTitulo() { return titulo; }
    public void setTitulo(String titulo) { this.titulo = titulo; }

    public String getDescricao() { return descricao; }
    public void setDescricao(String descricao) { this.descricao = descricao; }

    public String getAutor() { return autor; }
    public void setAutor(String autor) { this.autor = autor; }

    public String getAutorNome() { return autorNome; }
    public void setAutorNome(String autorNome) { this.autorNome = autorNome; }

    public String getDataCriacao() { return dataCriacao; }
    public void setDataCriacao(String dataCriacao) { this.dataCriacao = dataCriacao; }

    public List<EntitySugestaoVoto> getVotos() { return votos; }
    public void setVotos(List<EntitySugestaoVoto> votos) { this.votos = votos; }

    public Set<EntitySugestaoResposta> getRespostas() { return respostas; }
    public void setRespostas(Set<EntitySugestaoResposta> respostas) { this.respostas = respostas; }
}
