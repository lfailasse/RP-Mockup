package com.portfolio.projapi.DTOs;

import java.math.BigInteger;
import java.util.Objects;

import com.portfolio.projapi.Models.EntityCenC;
import com.portfolio.projapi.Models.EntityClasseFinanceira;
import com.portfolio.projapi.Models.EntityProjects;
import com.portfolio.projapi.Models.EntityRP;
import com.portfolio.projapi.Models.EntityRubrica;

import lombok.Getter;
import lombok.Setter;

@Getter
@Setter
public class RPEndpointAdaltoDTO {

    private String rpid;
    private String dataemissao;
    private String datapagamento;
    private String favorecido;
    private String department;
    private String desc;
    private String assinaturaAprovacao;
    private String assinaturaEmissao;
    private Double total;
    private Boolean status;
    private String financeirostatus;
    private String datacriacao;
    private String orcamento;
    private BigInteger notafiscal;
    private String emissaoNF;
    private String projeto;
    private String codigoRubrica;
    private String rubrica;
    private String classefinanceira;
    private String codigoClasseFinanceira;
    private String centrodecustos;
    private String formaPagamento;

    public RPEndpointAdaltoDTO(EntityRP entityRP) {
        EntityProjects projeto = entityRP.getProjeto();
        EntityRubrica rubrica = entityRP.getRubrica();
        EntityClasseFinanceira classeFinanceira = entityRP.getClassefinanceira();
        EntityCenC centroDeCustos = entityRP.getCentrodecustos();

        this.rpid = entityRP.getId();
        this.favorecido = entityRP.getFavorecido();
        this.department = entityRP.getDepartment();
        this.status = entityRP.getStatus();
        this.dataemissao = entityRP.getDataemissao();
        this.datacriacao = entityRP.getDatacriacao();
        this.datapagamento = entityRP.getDatapagamento();
        this.total = entityRP.getTotal();
        this.notafiscal = entityRP.getNotafiscal();
        this.emissaoNF = entityRP.getEmissaoNF();
        this.orcamento = entityRP.getOrcamento();

        this.projeto = projeto != null ? projeto.getName() : null;

        this.codigoRubrica = rubrica != null ? rubrica.getCode() : null;
        this.rubrica = rubrica != null ? rubrica.getName() : null;

        this.codigoClasseFinanceira = classeFinanceira != null ? classeFinanceira.getCode() : null;
        this.classefinanceira = classeFinanceira != null ? classeFinanceira.getName() : null;

        this.centrodecustos = centroDeCustos != null ? centroDeCustos.getName() : null;

        this.formaPagamento = entityRP.getPagamento();
        this.desc = entityRP.getDesc();
        this.financeirostatus = entityRP.getFinanceirostatus();

        this.assinaturaAprovacao = Objects.nonNull(entityRP.getRp_signature1()) ? "Assinado" : "Não assinado";
        this.assinaturaEmissao = Objects.nonNull(entityRP.getRp_signature2()) ? "Assinado" : "Não assinado";
    }
}