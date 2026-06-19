package com.portfolio.projapi.Models;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.Table;

@Entity
@Table(name = "classificacao")
public class EntityClassificacao {
    
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "classificacao_id")
    private Integer id;

    @Column(name = "classificacao_name")
    private String name;

    public EntityClassificacao(){

    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    

}
