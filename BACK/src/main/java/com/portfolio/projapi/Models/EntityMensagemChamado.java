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
@Table(name = "chamados_mensagens")
public class EntityMensagemChamado {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "mensagem_id")
    private Integer id;

    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "chamado_id")
    private EntityChamado chamado;

    @Column(name = "mensagem_autor")
    private String autor;

    @Column(name = "mensagem_autor_nome")
    private String autorNome;

    @Column(name = "mensagem_conteudo", columnDefinition = "TEXT")
    private String conteudo;

    @Column(name = "mensagem_data")
    private String dataCriacao;

    @Column(name = "mensagem_do_setor")
    private boolean doSetor;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public EntityChamado getChamado() { return chamado; }
    public void setChamado(EntityChamado chamado) { this.chamado = chamado; }

    public String getAutor() { return autor; }
    public void setAutor(String autor) { this.autor = autor; }

    public String getAutorNome() { return autorNome; }
    public void setAutorNome(String autorNome) { this.autorNome = autorNome; }

    public String getConteudo() { return conteudo; }
    public void setConteudo(String conteudo) { this.conteudo = conteudo; }

    public String getDataCriacao() { return dataCriacao; }
    public void setDataCriacao(String dataCriacao) { this.dataCriacao = dataCriacao; }

    public boolean isDoSetor() { return doSetor; }
    public void setDoSetor(boolean doSetor) { this.doSetor = doSetor; }
}
