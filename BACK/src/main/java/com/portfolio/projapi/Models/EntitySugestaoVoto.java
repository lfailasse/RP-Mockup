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
@Table(name = "sugestoes_votos")
public class EntitySugestaoVoto {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "voto_id")
    private Integer id;

    @JsonIgnore
    @ManyToOne
    @JoinColumn(name = "sugestao_id")
    private EntitySugestao sugestao;

    @Column(name = "voto_username")
    private String username;

    @Column(name = "voto_tipo")
    private String tipo;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }

    public EntitySugestao getSugestao() { return sugestao; }
    public void setSugestao(EntitySugestao sugestao) { this.sugestao = sugestao; }

    public String getUsername() { return username; }
    public void setUsername(String username) { this.username = username; }

    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }
}
