package com.portfolio.projapi.Models;

import java.util.ArrayList;
import java.util.List;

import javax.persistence.CascadeType;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.FetchType;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.OneToMany;
import javax.persistence.OrderBy;
import javax.persistence.Table;

@Entity
@Table(name = "chamados")
public class EntityChamado {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "chamado_id")
    private Integer id;

    @Column(name = "chamado_titulo")
    private String titulo;

    @Column(name = "chamado_descricao", columnDefinition = "TEXT")
    private String descricao;

    @Column(name = "chamado_autor")
    private String autor;

    @Column(name = "chamado_autor_nome")
    private String autorNome;

    @Column(name = "chamado_autor_department")
    private String autorDepartment;

    @Column(name = "chamado_setor_destino")
    private String setorDestino;

    @Column(name = "chamado_status")
    private String status;

    @Column(name = "chamado_assumido_por")
    private String assumidoPor;

    @Column(name = "chamado_assumido_por_nome")
    private String assumidoPorNome;

    @Column(name = "chamado_data_criacao")
    private String dataCriacao;

    @Column(name = "chamado_data_atualizacao")
    private String dataAtualizacao;

    @OneToMany(mappedBy = "chamado", cascade = CascadeType.ALL, fetch = FetchType.LAZY)
    @OrderBy("mensagem_id ASC")
    private List<EntityMensagemChamado> mensagens = new ArrayList<>();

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

    public String getAutorDepartment() { return autorDepartment; }
    public void setAutorDepartment(String autorDepartment) { this.autorDepartment = autorDepartment; }

    public String getSetorDestino() { return setorDestino; }
    public void setSetorDestino(String setorDestino) { this.setorDestino = setorDestino; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getAssumidoPor() { return assumidoPor; }
    public void setAssumidoPor(String assumidoPor) { this.assumidoPor = assumidoPor; }

    public String getAssumidoPorNome() { return assumidoPorNome; }
    public void setAssumidoPorNome(String assumidoPorNome) { this.assumidoPorNome = assumidoPorNome; }

    public String getDataCriacao() { return dataCriacao; }
    public void setDataCriacao(String dataCriacao) { this.dataCriacao = dataCriacao; }

    public String getDataAtualizacao() { return dataAtualizacao; }
    public void setDataAtualizacao(String dataAtualizacao) { this.dataAtualizacao = dataAtualizacao; }

    public List<EntityMensagemChamado> getMensagens() { return mensagens; }
    public void setMensagens(List<EntityMensagemChamado> mensagens) { this.mensagens = mensagens; }
}
