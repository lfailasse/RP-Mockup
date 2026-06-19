package com.portfolio.projapi.Models;

import javax.persistence.CascadeType;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.GeneratedValue;
import javax.persistence.GenerationType;
import javax.persistence.Id;
import javax.persistence.ManyToOne;
import javax.persistence.Table;

import com.fasterxml.jackson.annotation.JsonIgnore;

@Entity
@Table(name = "rpanexos")
public class EntityRPAnexos {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "anexo_id")
    private Integer id;

    @Column(name = "anexo_item")
    private byte[] anexo;

    @JsonIgnore
    @ManyToOne(cascade = CascadeType.DETACH)
    private EntityRP entityRP;

    @Column(name = "anexo_type")
    private String contentType;

    @Column(name = "anexo_originalname")
    private String originalFilename;

    @Column(name = "anexo_size")
    private Long fileSize;

    @Column(name = "anexo_position")
    private Integer position;

    public EntityRPAnexos() {

    }

    public EntityRP getEntityRP() {
        return entityRP;
    }


    public void setEntityRP(EntityRP entityRP) {
        this.entityRP = entityRP;
    }


    public byte[] getAnexo() {
        return anexo;
    }


    public void setAnexo(byte[] anexo) {
        this.anexo = anexo;
    }

    public String getContentType() {
        return contentType;
    }

    public void setContentType(String contentType) {
        this.contentType = contentType;
    }

    public String getOriginalFilename() {
        return originalFilename;
    }

    public void setOriginalFilename(String originalFilename) {
        this.originalFilename = originalFilename;
    }

    public Long getFileSize() {
        return fileSize;
    }

    public void setFileSize(Long fileSize) {
        this.fileSize = fileSize;
    }

    public Integer getId() {
        return id;
    }

    public void setId(Integer id) {
        this.id = id;
    }

    public Integer getPosition() {
        return position;
    }

    public void setPosition(Integer position) {
        this.position = position;
    }

    
    

}
