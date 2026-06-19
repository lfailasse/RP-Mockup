package com.portfolio.projapi.Models;

import java.math.BigInteger;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import java.util.UUID;

import javax.persistence.CascadeType;
import javax.persistence.Column;
import javax.persistence.Entity;
import javax.persistence.Id;
import javax.persistence.JoinColumn;
import javax.persistence.JoinTable;
import javax.persistence.ManyToMany;
import javax.persistence.ManyToOne;
import javax.persistence.OneToMany;
import javax.persistence.Table;


import com.fasterxml.jackson.annotation.JsonIgnore;
import org.hibernate.annotations.BatchSize;

@Entity
@Table(name = "RP")
public class EntityRP {

    @Id
    @Column(name = "rp_id")
    private String id;

    @Column(name = "rp_dataemissao")
    private String dataemissao;

    @Column(name = "rp_datapagamento")
    private String datapagamento;

    @Column(name = "rp_favorecido")
    private String favorecido;

    @Column(name = "rp_documento")
    private String documento;

    @Column(name = "rp_department")
    private String department;

    @Column(name = "rp_desc")
    private String desc;

    @Column(name = "rp_anexo")
    private String anexo;

    @Column(name = "rp_banco_n")
    private String banco_n;

    @Column(name = "rp_banco_nome")
    private String banco_nome;

    @Column(name = "rp_agencia_n")
    private String agencia_n;

    @Column(name = "rp_signature_1")
    private UUID rp_signature1;

    @Column(name = "rp_signature_2")
    private UUID rp_signature2;

    @Column(name = "rp_atesto_1")
    private Boolean rp_atesto1;

    @Column(name = "rp_atesto_2")
    private Boolean rp_atesto2;

    @Column(name = "rp_signature_contratos")
    private UUID rp_signature_contratos;

    @Column(name = "rp_agencia_nome")
    private String agencia_nome;

    @Column(name = "rp_cc_n")
    private String cc_n;

    @Column(name = "rp_classificacao")
    private String classificacao;

    @Column(name = "rp_pagamento")
    private String pagamento;

    @Column(name = "rp_total")
    private Double total;

    @Column(name = "rp_count")
    private long count = 1;

    @Column(name = "rp_status")
    private Boolean status;

    @Column(name = "rp_rejected")
    private Boolean rejected;

    @Column(name = "rp_rejected_setor")
    private String rejectedsetor;

    @Column(name = "rp_rejected_reason")
    private String rejectedreason;

    @Column(name = "rp_financeirostatus")
    private String financeirostatus;

    @Column(name = "rp_financeirorecebimento")
    private String financeirorecebimento;

    @Column(name = "rp_contaprovisao")
    private Double contaprovisao;

    @Column(name = "rp_contaexecucao")
    private Double contaexecucao;

    @Column(name = "rp_saved")
    private Boolean saved;

    @Column(name = "rp_modelname")
    private String modelname;

    @Column(name = "rp_datacriacao")
    private String datacriacao;

    @Column(name = "rp_dataaprovacao")
    private String dataaprovacao;

    @Column(name = "rp_aprovacao_rh")
    private Boolean aprovacaorh;

    @Column(name = "rp_dataaprovacao_rh")
    private String dataAprovacaoRH;

    @Column(name = "rp_aprovacao_orcamento")
    private Boolean aprovacaoOrcamento;

    @Column(name = "rp_dataaprovacao_orcamento")
    private String dataAprovacaoOrcamento;

    @Column(name = "rp_aprovacao_compras")
    private Boolean aprovacaoCompras;

    @Column(name = "rp_dataaprovacao_compras")
    private String dataAprovacaoCompras;

    @Column(name = "rp_aprovacao_administrativo")
    private Boolean aprovacaoAdministrativo;

    @Column(name = "rp_dataaprovacao_administrativo")
    private String dataAprovacaoAdministrativo;

    @Column(name = "rp_prontoparaaprovacao_projeto")
    private Boolean prontoParaAprovacaoProjeto;

    @Column(name = "rp_dataprontoparaaprovacao_projeto")
    private String dataProntoParaAprovacaoProjeto;

    @Column(name = "rp_aprovacao_matriz")
    private Boolean aprovacaomatriz;

    @Column(name = "rp_dataaprovacao_matriz")
    private String dataAprovacaoMatriz;

    @Column(name = "rp_aprovacaogerencia_matriz")
    private Boolean aprovacaoGerenciaMatriz;

    @Column(name = "rp_dataaprovacaogerencia_matriz")
    private String dataAprovacaoGerenciaMatriz;

    @Column(name = "rp_atesto_administrativo")
    private String atestoAdministrativo;

    @Column(name = "rp_projeto_emitido")
    private String projetoEmitido;

    @Column(name = "rp_orcamento")
    private String orcamento;

    @Column(name = "rp_lancamentocompras")
    private Boolean lancamentoCompras;

    @Column(name = "rp_aprovacao_contratos")
    private Boolean aprovacaoContratos;

    @Column(name = "rp_dataaprovacao_contratos")
    private String dataAprovacaoContratos;

    @Column(name = "rp_interacao_contratos")
    private Boolean interacaoContratos;

    @Column(name = "rp_notificacao_orcamento")
    private String notificacaoOrcamento;

    @Column(name = "rp_observacao")
    private String observacao;

    @Column(name = "rp_valorfinal")
    private Double valorfinal;

    @Column(name = "rp_notafiscal")
    private BigInteger notafiscal;

    @Column(name = "rp_parcela")
    private Integer parcela;

    @Column(name = "rp_emissaonf")
    private String emissaoNF;

    @Column(name = "rp_competencia")
    private String competencia;

    @Column(name = "rp_classificacao_contratos")
    private String classificacaoContratos;

    @OneToMany(mappedBy = "entityRP", cascade = CascadeType.ALL, orphanRemoval = true)
    private List<EntityRPItems> rpitems = new ArrayList<>();

    @JsonIgnore
    @OneToMany(mappedBy = "entityRP", cascade = CascadeType.ALL)
    private List<EntityRPAnexos> rpanexos = new ArrayList<>();

    @OneToMany(mappedBy = "entityRP", cascade = CascadeType.ALL)
    private List<EntityRPFinanceiroAnexos> rpfanexos = new ArrayList<>();

    @ManyToOne()
    @JoinColumn(name = "rp_project_id", referencedColumnName = "project_id")
    private EntityProjects projeto;

    @ManyToOne(cascade = CascadeType.PERSIST)
    @JoinColumn(name = "rp_rubrica_id", referencedColumnName = "rubrica_id")
    private EntityRubrica rubrica;

    @ManyToOne(cascade = CascadeType.PERSIST)
    @JoinColumn(name = "rp_classefinanceira_id", referencedColumnName = "classefinanceira_id")
    private EntityClasseFinanceira classefinanceira;

    @ManyToOne()
    @JoinColumn(name = "rp_centrodecusto_id", referencedColumnName = "cenc_id")
    private EntityCenC centrodecustos;

    @ManyToMany(cascade = CascadeType.PERSIST)
    @JoinTable(
        name = "rp_rateio_cc",
        joinColumns = @JoinColumn(name = "rp_id"),
        inverseJoinColumns = @JoinColumn(name = "cenc_id")
    )
    @BatchSize(size = 50)
    private Set<EntityCenC> rateioCentrosDeCusto = new HashSet<>();

    public EntityRP() {

    }

    public String getId() {
        return id;
    }

    public void setId(String id) {
        this.id = id;
    }

    public String getDataemissao() {
        return dataemissao;
    }

    public void setDataemissao(String dataemissao) {
        this.dataemissao = dataemissao;
    }

    public String getDatapagamento() {
        return datapagamento;
    }

    public void setDatapagamento(String datapagamento) {
        this.datapagamento = datapagamento;
    }

    public String getFavorecido() {
        return favorecido;
    }

    public void setFavorecido(String favorecido) {
        this.favorecido = favorecido;
    }

    public String getDocumento() {
        return documento;
    }

    public void setDocumento(String documento) {
        this.documento = documento;
    }

    public String getDesc() {
        return desc;
    }

    public void setDesc(String desc) {
        this.desc = desc;
    }

    public List<EntityRPItems> getRpitems() {
        return rpitems;
    }

    public void setRpitems(List<EntityRPItems> rpitems) {
        this.rpitems = rpitems;
    }

    public Double getTotal() {
        return total;
    }

    public void setTotal(Double total) {
        this.total = total;
    }

    public String getPagamento() {
        return pagamento;
    }

    public void setPagamento(String pagamento) {
        this.pagamento = pagamento;
    }

    public String getAnexo() {
        return anexo;
    }

    public void setAnexo(String anexo) {
        this.anexo = anexo;
    }

    public String getBanco_nome() {
        return banco_nome;
    }

    public void setBanco_nome(String banco_nome) {
        this.banco_nome = banco_nome;
    }

    public String getAgencia_nome() {
        return agencia_nome;
    }

    public void setAgencia_nome(String agencia_nome) {
        this.agencia_nome = agencia_nome;
    }

    public long getCount() {
        return count;
    }

    public void setCount(long count) {
        this.count = count;
    }

    public Boolean getStatus() {
        return status;
    }

    public void setStatus(Boolean status) {
        this.status = status;
    }

    public UUID getRp_signature1() {
        return rp_signature1;
    }

    public void setRp_signature1(UUID rp_signature1) {
        this.rp_signature1 = rp_signature1;
    }

    public UUID getRp_signature2() {
        return rp_signature2;
    }

    public void setRp_signature2(UUID rp_signature2) {
        this.rp_signature2 = rp_signature2;
    }

    public String getClassificacao() {
        return classificacao;
    }

    public void setClassificacao(String classificacao) {
        this.classificacao = classificacao;
    }

    public Boolean getSaved() {
        return saved;
    }

    public void setSaved(Boolean saved) {
        this.saved = saved;
    }

    public String getModelname() {
        return modelname;
    }

    public void setModelname(String modelname) {
        this.modelname = modelname;
    }

    public String getDatacriacao() {
        return datacriacao;
    }

    public void setDatacriacao(String datacriacao) {
        this.datacriacao = datacriacao;
    }

    public String getFinanceirostatus() {
        return financeirostatus;
    }

    public void setFinanceirostatus(String financeirostatus) {
        this.financeirostatus = financeirostatus;
    }

    public List<EntityRPAnexos> getRpanexos() {
        return rpanexos;
    }

    public void setRpanexos(List<EntityRPAnexos> cAnexos) {
        this.rpanexos = cAnexos;
    }

    public String getObservacao() {
        return observacao;
    }

    public void setObservacao(String observacao) {
        this.observacao = observacao;
    }

    public Double getValorfinal() {
        return valorfinal;
    }

    public void setValorfinal(Double valorfinal) {
        this.valorfinal = valorfinal;
    }

    public List<EntityRPFinanceiroAnexos> getRpfanexos() {
        return rpfanexos;
    }

    public void setRpfanexos(List<EntityRPFinanceiroAnexos> rpfanexos) {
        this.rpfanexos = rpfanexos;
    }

    public String getDataaprovacao() {
        return dataaprovacao;
    }

    public void setDataaprovacao(String dataaprovacao) {
        this.dataaprovacao = dataaprovacao;
    }

    public Boolean getRejected() {
        return rejected;
    }

    public void setRejected(Boolean rejected) {
        this.rejected = rejected;
    }

    public String getRejectedreason() {
        return rejectedreason;
    }

    public void setRejectedreason(String rejectedreason) {
        this.rejectedreason = rejectedreason;
    }

    public String getDepartment() {
        return department;
    }

    public void setDepartment(String department) {
        this.department = department;
    }

    public Boolean getAprovacaorh() {
        return aprovacaorh;
    }

    public void setAprovacaorh(Boolean aprovacaorh) {
        this.aprovacaorh = aprovacaorh;
    }

    public String getDataAprovacaoRH() {
        return dataAprovacaoRH;
    }

    public void setDataAprovacaoRH(String dataAprovacaoRH) {
        this.dataAprovacaoRH = dataAprovacaoRH;
    }

    public Double getContaprovisao() {
        return contaprovisao;
    }

    public void setContaprovisao(Double contaprovisao) {
        this.contaprovisao = contaprovisao;
    }

    public Double getContaexecucao() {
        return contaexecucao;
    }

    public void setContaexecucao(Double contaexecucao) {
        this.contaexecucao = contaexecucao;
    }

    public EntityProjects getProjeto() {
        return projeto;
    }

    public void setProjeto(EntityProjects projeto) {
        this.projeto = projeto;
    }

    public EntityRubrica getRubrica() {
        return rubrica;
    }

    public void setRubrica(EntityRubrica rubrica) {
        this.rubrica = rubrica;
    }

    public EntityClasseFinanceira getClassefinanceira() {
        return classefinanceira;
    }

    public void setClassefinanceira(EntityClasseFinanceira classefinanceira) {
        this.classefinanceira = classefinanceira;
    }

    public EntityCenC getCentrodecustos() {
        return centrodecustos;
    }

    public void setCentrodecustos(EntityCenC centrodecustos) {
        this.centrodecustos = centrodecustos;
    }

    public Boolean getAprovacaoOrcamento() {
        return aprovacaoOrcamento;
    }

    public void setAprovacaoOrcamento(Boolean aprovacaoOrcamento) {
        this.aprovacaoOrcamento = aprovacaoOrcamento;
    }

    public String getDataAprovacaoOrcamento() {
        return dataAprovacaoOrcamento;
    }

    public void setDataAprovacaoOrcamento(String dataAprovacaoOrcamento) {
        this.dataAprovacaoOrcamento = dataAprovacaoOrcamento;
    }

    public Boolean getAprovacaoCompras() {
        return aprovacaoCompras;
    }

    public void setAprovacaoCompras(Boolean aprovacaoCompras) {
        this.aprovacaoCompras = aprovacaoCompras;
    }

    public String getDataAprovacaoCompras() {
        return dataAprovacaoCompras;
    }

    public void setDataAprovacaoCompras(String dataAprovacaoCompras) {
        this.dataAprovacaoCompras = dataAprovacaoCompras;
    }

    public Boolean getAprovacaoAdministrativo() {
        return aprovacaoAdministrativo;
    }

    public void setAprovacaoAdministrativo(Boolean aprovacaoAdministrativo) {
        this.aprovacaoAdministrativo = aprovacaoAdministrativo;
    }

    public String getDataAprovacaoAdministrativo() {
        return dataAprovacaoAdministrativo;
    }

    public void setDataAprovacaoAdministrativo(String dataAprovacaoAdministrativo) {
        this.dataAprovacaoAdministrativo = dataAprovacaoAdministrativo;
    }

    public Boolean getAprovacaoContratos() {
        return aprovacaoContratos;
    }

    public void setAprovacaoContratos(Boolean aprovacaoContratos) {
        this.aprovacaoContratos = aprovacaoContratos;
    }

    public String getDataAprovacaoContratos() {
        return dataAprovacaoContratos;
    }

    public void setDataAprovacaoContratos(String dataAprovacaoContratos) {
        this.dataAprovacaoContratos = dataAprovacaoContratos;
    }

    public Boolean getInteracaoContratos() {
        return interacaoContratos;
    }

    public void setInteracaoContratos(Boolean interacaoContratos) {
        this.interacaoContratos = interacaoContratos;
    }

    public String getAtestoAdministrativo() {
        return atestoAdministrativo;
    }

    public void setAtestoAdministrativo(String atestoAdministrativo) {
        this.atestoAdministrativo = atestoAdministrativo;
    }

    public String getOrcamento() {
        return orcamento;
    }

    public void setOrcamento(String orcamento) {
        this.orcamento = orcamento;
    }

    public Boolean getLancamentoCompras() {
        return lancamentoCompras;
    }

    public void setLancamentoCompras(Boolean lancamentoCompras) {
        this.lancamentoCompras = lancamentoCompras;
    }

    public UUID getRp_signature_contratos() {
        return rp_signature_contratos;
    }

    public void setRp_signature_contratos(UUID rp_signature_contratos) {
        this.rp_signature_contratos = rp_signature_contratos;
    }

    public String getBanco_n() {
        return banco_n;
    }

    public void setBanco_n(String banco_n) {
        this.banco_n = banco_n;
    }

    public String getAgencia_n() {
        return agencia_n;
    }

    public void setAgencia_n(String agencia_n) {
        this.agencia_n = agencia_n;
    }

    public String getCc_n() {
        return cc_n;
    }

    public void setCc_n(String cc_n) {
        this.cc_n = cc_n;
    }

    public String getFinanceirorecebimento() {
        return financeirorecebimento;
    }

    public void setFinanceirorecebimento(String financeirorecebimento) {
        this.financeirorecebimento = financeirorecebimento;
    }

    public Boolean getAprovacaomatriz() {
        return aprovacaomatriz;
    }

    public void setAprovacaomatriz(Boolean aprovacaomatriz) {
        this.aprovacaomatriz = aprovacaomatriz;
    }

    public String getDataAprovacaoMatriz() {
        return dataAprovacaoMatriz;
    }

    public void setDataAprovacaoMatriz(String dataAprovacaoMatriz) {
        this.dataAprovacaoMatriz = dataAprovacaoMatriz;
    }

    public Boolean getAprovacaoGerenciaMatriz() {
        return aprovacaoGerenciaMatriz;
    }

    public void setAprovacaoGerenciaMatriz(Boolean aprovacaoGerenciaMatriz) {
        this.aprovacaoGerenciaMatriz = aprovacaoGerenciaMatriz;
    }

    public String getDataAprovacaoGerenciaMatriz() {
        return dataAprovacaoGerenciaMatriz;
    }

    public void setDataAprovacaoGerenciaMatriz(String dataAprovacaoGerenciaMatriz) {
        this.dataAprovacaoGerenciaMatriz = dataAprovacaoGerenciaMatriz;
    }

    public String getProjetoEmitido() {
        return projetoEmitido;
    }

    public void setProjetoEmitido(String projetoEmitido) {
        this.projetoEmitido = projetoEmitido;
    }

    public Boolean getProntoParaAprovacaoProjeto() {
        return prontoParaAprovacaoProjeto;
    }

    public void setProntoParaAprovacaoProjeto(Boolean prontoParaAprovacaoProjeto) {
        this.prontoParaAprovacaoProjeto = prontoParaAprovacaoProjeto;
    }

    public String getDataProntoParaAprovacaoProjeto() {
        return dataProntoParaAprovacaoProjeto;
    }

    public void setDataProntoParaAprovacaoProjeto(String dataProntoParaAprovacaoProjeto) {
        this.dataProntoParaAprovacaoProjeto = dataProntoParaAprovacaoProjeto;
    }

    public String getNotificacaoOrcamento() {
        return notificacaoOrcamento;
    }

    public void setNotificacaoOrcamento(String notificacaoOrcamento) {
        this.notificacaoOrcamento = notificacaoOrcamento;
    }

    public String getRejectedsetor() {
        return rejectedsetor;
    }

    public void setRejectedsetor(String rejectedsetor) {
        this.rejectedsetor = rejectedsetor;
    }

    public String getEmissaoNF() {
        return emissaoNF;
    }

    public void setEmissaoNF(String emissaoNF) {
        this.emissaoNF = emissaoNF;
    }

    public String getClassificacaoContratos() {
        return classificacaoContratos;
    }

    public void setClassificacaoContratos(String classificacaoContratos) {
        this.classificacaoContratos = classificacaoContratos;
    }

    public Set<EntityCenC> getRateioCentrosDeCusto() {
        return rateioCentrosDeCusto;
    }

    public void setRateioCentrosDeCusto(Set<EntityCenC> rateioCentrosDeCusto) {
        this.rateioCentrosDeCusto = rateioCentrosDeCusto;
    }

    public Integer getParcela() {
        return parcela;
    }

    public void setParcela(Integer parcela) {
        this.parcela = parcela;
    }

    public String getCompetencia() {
        return competencia;
    }

    public void setCompetencia(String competencia) {
        this.competencia = competencia;
    }

    public Boolean getRp_atesto1() {
        return rp_atesto1;
    }

    public void setRp_atesto1(Boolean rp_atesto1) {
        this.rp_atesto1 = rp_atesto1;
    }

    public Boolean getRp_atesto2() {
        return rp_atesto2;
    }

    public void setRp_atesto2(Boolean rp_atesto2) {
        this.rp_atesto2 = rp_atesto2;
    }

    public BigInteger getNotafiscal() {
        return notafiscal;
    }

    public void setNotafiscal(BigInteger notafiscal) {
        this.notafiscal = notafiscal;
    }

    

}