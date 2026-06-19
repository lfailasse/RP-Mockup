package com.portfolio.projapi.Models;

import java.util.ArrayList;
import java.util.List;

import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.ManyToOne;
import javax.persistence.OneToMany;
import javax.persistence.OneToOne;
import javax.persistence.Table;

import com.fasterxml.jackson.annotation.JsonBackReference;
import com.fasterxml.jackson.annotation.JsonIgnore;
    
@Entity
@Table(name = "centrodecustos")
public class EntityCenC {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "cenc_id")
    private Integer id;

    @Column(name = "cenc_name")
    private String name;

    @ManyToOne()
    @JoinColumn(name = "project_id", referencedColumnName = "project_id")
    @JsonBackReference
    private EntityProjects project;

    public EntityCenC() {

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

    public EntityProjects getProject() {
        return project;
    }

    public void setProject(EntityProjects project) {
        this.project = project;
    }

}
