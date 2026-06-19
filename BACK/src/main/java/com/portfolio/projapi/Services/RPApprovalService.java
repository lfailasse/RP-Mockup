package com.portfolio.projapi.Services;

import java.text.SimpleDateFormat;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.util.Date;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.portfolio.projapi.Models.EntityClasseFinanceira;
import com.portfolio.projapi.Models.EntityRP;
import com.portfolio.projapi.Models.EntityRubrica;
import com.portfolio.projapi.Repositories.ClasseFinanceiraRepository;
import com.portfolio.projapi.Repositories.RPRepository;
import com.portfolio.projapi.Repositories.RubricaRepository;
import com.portfolio.projapi.Security.Models.User;

@Service
public class RPApprovalService {

    @Autowired
    private RPRepository rpRepository;

    @Autowired
    private RubricaRepository rubricaRepository;

    @Autowired
    private ClasseFinanceiraRepository classeFinanceiraRepository;

    private String timestampAprovacao(User user) {
        ZonedDateTime agora = ZonedDateTime.now();
        LocalDateTime local = LocalDateTime.ofInstant(agora.toInstant(), ZoneOffset.UTC);
        Date data = Date.from(local.atZone(ZoneId.of("+3")).toInstant());
        return new SimpleDateFormat("'Aprovado' 'em' dd/MM/yyyy 'às' HH:mm:ss").format(data)
                .concat(" por " + user.getName());
    }

    private String timestampGenerico(String prefixo, User user) {
        ZonedDateTime agora = ZonedDateTime.now();
        LocalDateTime local = LocalDateTime.ofInstant(agora.toInstant(), ZoneOffset.UTC);
        Date data = Date.from(local.atZone(ZoneId.of("+3")).toInstant());
        return new SimpleDateFormat("'" + prefixo + "' 'em' dd/MM/yyyy 'às' HH:mm:ss").format(data)
                .concat(" por " + user.getName());
    }

    public EntityRP approveAdministrativo(String id, User user) {
        EntityRP rp = rpRepository.findByid(id);
        String timestamp = timestampAprovacao(user);
        if ("MATRIZ".equals(rp.getProjetoEmitido()) || !user.getProject().contains("MATRIZ")) {
            rp.setAprovacaoAdministrativo(true);
            rp.setDataAprovacaoAdministrativo(timestamp);
            rp.setRp_signature1(user.getId());
        } else {
            rp.setAprovacaoGerenciaMatriz(true);
            rp.setDataAprovacaoGerenciaMatriz(timestamp);
        }
        if (rp.getRp_signature1() == null) {
            rp.setDataAprovacaoGerenciaMatriz(timestamp);
            rp.setRp_signature1(user.getId());
        }
        return rpRepository.save(rp);
    }

    public EntityRP approveCompras(String id, User user) {
        EntityRP rp = rpRepository.findByid(id);
        String timestamp = timestampAprovacao(user);
        if ("MATRIZ".equals(rp.getProjetoEmitido()) || !user.getProject().startsWith("MATRIZ")) {
            rp.setAprovacaoCompras(true);
            rp.setDataAprovacaoCompras(timestamp);
            rp.setRp_signature1(user.getId());
        } else {
            rp.setAprovacaoGerenciaMatriz(true);
            rp.setDataAprovacaoGerenciaMatriz(timestamp);
        }
        return rpRepository.save(rp);
    }

    public EntityRP approveMatrizCompras(String id, User user) {
        EntityRP rp = rpRepository.findByid(id);
        rp.setAprovacaomatriz(true);
        rp.setDataAprovacaoMatriz(timestampAprovacao(user));
        return rpRepository.save(rp);
    }

    public EntityRP approveContratos(String id, User user) {
        EntityRP rp = rpRepository.findByid(id);
        rp.setRp_signature_contratos(user.getId());
        rp.setDataAprovacaoContratos(timestampAprovacao(user));
        rp.setAprovacaoContratos(true);
        rp.setInteracaoContratos(true);
        return rpRepository.save(rp);
    }

    public EntityRP approveOrcamento(String id, Integer rubricaId, Integer classeId, User user) {
        EntityRP rp = rpRepository.findByid(id);
        EntityRubrica rubrica = rubricaRepository.getReferenceById(rubricaId);
        EntityClasseFinanceira classe = classeFinanceiraRepository.getReferenceById(classeId);
        if (!rubrica.equals(rp.getRubrica()))
            rp.setRubrica(rubrica);
        if (!classe.equals(rp.getClassefinanceira()))
            rp.setClassefinanceira(classe);
        rp.setDataAprovacaoOrcamento(timestampAprovacao(user));
        rp.setAprovacaoOrcamento(true);
        rp.setStatus(false);
        rp.setRejected(false);
        rp.setRejectedreason(null);
        return rpRepository.save(rp);
    }

    public EntityRP approveRH(String id, User user) {
        EntityRP rp = rpRepository.findByid(id);
        rp.setAprovacaorh(true);
        rp.setDataAprovacaoRH(timestampAprovacao(user));
        rp.setRp_signature1(user.getId());
        return rpRepository.save(rp);
    }

    public EntityRP pronto(String id, User user) {
        EntityRP rp = rpRepository.findByid(id);
        String timestamp = timestampGenerico("Pronta", user);
        rp.setStatus(false);
        rp.setRejected(false);
        rp.setRejectedreason(null);
        rp.setRejectedsetor(null);
        if (!user.getProject().startsWith("MATRIZ")) {
            rp.setProntoParaAprovacaoProjeto(true);
            rp.setDataProntoParaAprovacaoProjeto(timestamp);
        } else {
            rp.setAprovacaomatriz(true);
            rp.setDataAprovacaoMatriz(timestamp);
        }

        return rpRepository.save(rp);
    }

    public EntityRP aplicarDevolucaoDepartamentoMatriz(String rpid, String reason, User user) {
        EntityRP rp = rpRepository.findByid(rpid);
        if (rp.getProjetoEmitido().equals("MATRIZ")) {
            rp.setRp_signature1(null);
            rp.setAprovacaorh(false);
            rp.setAprovacaoCompras(false);
            rp.setAprovacaoAdministrativo(false);
        }
        rp.setRejectedsetor(null);
        rp.setAprovacaoContratos(false);
        rp.setAprovacaoOrcamento(false);
        rp.setAprovacaomatriz(false);
        rp.setStatus(true);
        rp.setRejected(true);
        rp.setRejectedreason(user.getName() + ": " + reason);
        return rpRepository.save(rp);
    }

    public EntityRP aplicarDevolucaoDepartamentoInicialProjeto(String rpid, String reason, User user) {
        EntityRP rp = rpRepository.findByid(rpid);
        rp.setRp_signature1(null);
        rp.setProntoParaAprovacaoProjeto(false);
        rp.setAprovacaorh(false);
        rp.setAprovacaoCompras(false);
        rp.setAprovacaoAdministrativo(false);
        rp.setAprovacaomatriz(false);
        rp.setAprovacaoContratos(false);
        rp.setAprovacaoOrcamento(false);
        rp.setAprovacaoGerenciaMatriz(false);
        rp.setStatus(true);
        rp.setRejected(true);
        rp.setRejectedreason(user.getName() + ": " + reason);
        rp.setRejectedsetor(null);
        return rpRepository.save(rp);
    }

    public EntityRP devolverAprovacaoGerenteProjeto(String id, String reason, User user, String setor) {
        EntityRP rp = rpRepository.findByid(id);
        rp.setProntoParaAprovacaoProjeto(false);
        rp.setStatus(true);
        rp.setRejected(true);
        rp.setRejectedreason(user.getName() + ": " + reason);
        return rpRepository.save(rp);
    }

    public EntityRP devolverOrcamentoParaContratos(String id, String reason, User user) {
        EntityRP rp = rpRepository.findByid(id);
        rp.setAprovacaoOrcamento(false);
        rp.setAprovacaoContratos(false);
        rp.setStatus(true);
        rp.setRejected(true);
        rp.setRejectedsetor("CONTRATOS");
        rp.setRejectedreason(user.getName() + ": " + reason);
        return rpRepository.save(rp);
    }

    public EntityRP devolverFinanceiroParaOrcamento(String id, String reason, User user) {
        EntityRP rp = rpRepository.findByid(id);
        rp.setAprovacaoOrcamento(false);
        rp.setStatus(true);
        rp.setRejected(true);
        rp.setRejectedsetor("ORCAMENTO");
        rp.setRejectedreason(user.getName() + ": " + reason);
        return rpRepository.save(rp);
    }

    public EntityRP lancamentoCompras(String id) {
        EntityRP rp = rpRepository.findByid(id);
        rp.setLancamentoCompras(true);
        return rpRepository.save(rp);
    }

    public EntityRP orcamentoChange(String id, String orcamento) {
        EntityRP rp = rpRepository.findByid(id);
        rp.setOrcamento(orcamento);
        return rpRepository.save(rp);
    }

    public EntityRP orcamentoNotified(String id) {
        EntityRP rp = rpRepository.findByid(id);
        rp.setNotificacaoOrcamento(null);
        return rpRepository.save(rp);
    }

    public EntityRP atesto(String id) {
        EntityRP rp = rpRepository.findByid(id);
        if (!Boolean.TRUE.equals(rp.getRp_atesto1())) {
            rp.setRp_atesto1(true);
        } else {
            rp.setRp_atesto2(true);
        }
        return rpRepository.save(rp);
    }

    public EntityRP setFinanceiroStatus(String id, String status, String nomeUsuario) {
        ZonedDateTime agora = ZonedDateTime.now();
        LocalDateTime local = LocalDateTime.ofInstant(agora.toInstant(), ZoneOffset.UTC);
        Date data = Date.from(local.atZone(ZoneId.of("+3")).toInstant());
        String timestamp = new SimpleDateFormat("'Recebido' 'em' dd/MM/yyyy 'às' HH:mm:ss")
                .format(data).concat(" por " + nomeUsuario);
        EntityRP rp = rpRepository.findByid(id);
        rp.setFinanceirostatus(status);
        if (rp.getFinanceirorecebimento() == null) {
            rp.setFinanceirorecebimento(timestamp);
        }
        return rpRepository.save(rp);
    }
}
