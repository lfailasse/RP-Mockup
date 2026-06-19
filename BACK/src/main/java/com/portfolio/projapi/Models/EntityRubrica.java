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
import javax.persistence.JoinTable;
import javax.persistence.ManyToMany;
import javax.persistence.ManyToOne;
import javax.persistence.OneToMany;
import javax.persistence.OneToOne;
import javax.persistence.Table;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonManagedReference;


@JsonIgnoreProperties({"hibernateLazyInitializer", "handler"})
@Entity
@Table(name = "rubricas")
public class EntityRubrica {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "rubrica_id")
    private Integer id;

    @Column(name = "rubrica_code")
    private String code;

    @Column(name = "rubrica_nome")
    private String name;

    @ManyToOne()
    @JoinColumn(name = "project_id", referencedColumnName = "project_id")
    @JsonBackReference
    private EntityProjects project;

    @OneToMany(mappedBy = "rubrica", fetch = FetchType.LAZY)
    @JsonManagedReference
    private List<EntityClasseFinanceira> classefinanceira = new ArrayList<>();

    public EntityRubrica() {

    }

    public String getName() {
        return name;
    }

    public void setName(String name) {
      this.name = name;
    }

    public List<EntityClasseFinanceira> getClassefinanceira() {
        return classefinanceira;
    }

    public void setClassefinanceira(List<EntityClasseFinanceira> classefinanceira) {
        this.classefinanceira = classefinanceira;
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

    public EntityProjects getProject() {
        return project;
    }

    public void setProject(EntityProjects project) {
        this.project = project;
    }

}
