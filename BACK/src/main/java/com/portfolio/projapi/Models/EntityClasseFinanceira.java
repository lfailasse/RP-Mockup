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
import javax.persistence.JoinColumn;
import javax.persistence.ManyToMany;
import javax.persistence.ManyToOne;
import javax.persistence.OneToMany;
import javax.persistence.OneToOne;
import javax.persistence.SequenceGenerator;
import javax.persistence.Table;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;

@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Entity
@Table(name = "classesfinanceiras")
public class EntityClasseFinanceira {

    @Id
    @GeneratedValue(strategy = GenerationType.SEQUENCE, generator = "classefinanceira_seq")
    @SequenceGenerator(name = "classefinanceira_seq", sequenceName = "classesfinanceiras_classefinanceira_id_seq", allocationSize = 1)
    @Column(name = "classefinanceira_id")
    private Integer id;

    @Column(name = "classefinanceira_code")
    private String code;

    @Column(name = "classefinanceira_name")
    private String name;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "rubrica_id", referencedColumnName = "rubrica_id")
    @JsonBackReference
    private EntityRubrica rubrica;

    public EntityClasseFinanceira() {

    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
        this.name = name;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public String getCode() {
        return code;
    }

    public void setCode(String code) {
        this.code = code;
    }

    public EntityRubrica getRubrica() {
        return rubrica;
    }

    public void setRubrica(EntityRubrica rubrica) {
        this.rubrica = rubrica;
    }


}
