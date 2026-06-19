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

@Table(name = "rpfinanceiroanexos")
@Entity
public class EntityRPFinanceiroAnexos {

    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    @Column(name = "anexo_id")
    private Integer anexoId;

    @Column(name = "anexo_item")
    private byte[] anexo;

    @JsonIgnore
    @ManyToOne(cascade = CascadeType.ALL)
    private EntityRP entityRP;

    @Column(name = "anexo_type")
    private String contentType;

    @Column(name = "anexo_originalname")
    private String originalFilename;

    @Column(name = "anexo_size")
    private Long fileSize;

    public EntityRPFinanceiroAnexos(){

    }

    public Integer getAnexoId() {
        return anexoId;
    }

    public void setAnexoId(Integer anexoId) {
        this.anexoId = anexoId;
    }

    public byte[] getAnexo() {
        return anexo;
    }

    public void setAnexo(byte[] anexo) {
        this.anexo = anexo;
    }

    public EntityRP getEntityRP() {
        return entityRP;
    }

    public void setEntityRP(EntityRP entityRP) {
        this.entityRP = entityRP;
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

    
}
