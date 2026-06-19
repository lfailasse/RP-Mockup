package com.portfolio.projapi.Services;

import java.io.IOException;
import java.text.SimpleDateFormat;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.ZonedDateTime;
import java.util.ArrayList;
import java.util.Date;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Objects;
import java.util.Set;
import java.util.stream.Collectors;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.Nullable;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import com.portfolio.projapi.Controllers.RPRecipientController;
import com.portfolio.projapi.DTOs.RPDTO;
import com.portfolio.projapi.Exceptions.NFException;
import com.portfolio.projapi.LogService.CustomLogService;
import com.portfolio.projapi.Mappers.RPMappers.DTOtoEntityRP;
import com.portfolio.projapi.Mappers.RPMappers.RPItemMapper;
import com.portfolio.projapi.Models.EntityClasseFinanceira;
import com.portfolio.projapi.Models.EntityProjects;
import com.portfolio.projapi.Models.EntityRP;
import com.portfolio.projapi.Models.EntityRPAnexos;
import com.portfolio.projapi.Models.EntityRPItems;
import com.portfolio.projapi.Models.EntityRPRecipient;
import com.portfolio.projapi.Models.EntityRubrica;
import com.portfolio.projapi.Repositories.CenCRepository;
import com.portfolio.projapi.Repositories.ClasseFinanceiraRepository;
import com.portfolio.projapi.Repositories.RPAnexosRepository;
import com.portfolio.projapi.Repositories.RPRecipientsRepository;
import com.portfolio.projapi.Repositories.RPRepository;
import com.portfolio.projapi.Repositories.RubricaRepository;
import com.portfolio.projapi.Security.Models.User;

@Service
public class RPService {

    @Autowired
    private RPRepository rpRepository;

    @Autowired
    private RPAnexosRepository rpAnexosRepository;

    @Autowired
    private RPRecipientsRepository recipientsRepository;

    @Autowired
    private RubricaRepository rubricaRepository;

    @Autowired
    private ClasseFinanceiraRepository classeFinanceiraRepository;

    @Autowired
    private RPAuditService auditService;

    @Autowired
    private CustomLogService logService;

    @Autowired
    private RPRecipientController rpRecipientController;

    @Autowired
    private DTOtoEntityRP dtoToEntityRP;

    @Autowired
    private RPItemMapper rpItemMapper;

    @Autowired
    private CenCRepository cencRepository;

    public ResponseEntity<EntityRP> create(RPDTO rpdto, @Nullable MultipartFile[] files, User user)
            throws Exception {

        SimpleDateFormat isoFmt = new SimpleDateFormat("yyyy-MM-dd");
        SimpleDateFormat brFmt = new SimpleDateFormat("dd/MM/yyyy");
        String dataemissao = brFmt.format(isoFmt.parse(rpdto.getEntityRP().getDataemissao()));
        String datapagamento = brFmt.format(isoFmt.parse(rpdto.getEntityRP().getDatapagamento()));

        ZonedDateTime agora = ZonedDateTime.now();
        LocalDateTime local = LocalDateTime.ofInstant(agora.toInstant(), ZoneOffset.UTC);
        Date dataAtual = Date.from(local.atZone(ZoneId.of("+3")).toInstant());
        String datacriacao = new SimpleDateFormat("'Emitido' 'em' dd/MM/yyyy 'às' HH:mm:ss")
                .format(dataAtual).concat(" por " + user.getName());

        String emissaoNF = null;
        if (rpdto.getEntityRP().getEmissaoNF() != null) {
            emissaoNF = brFmt.format(isoFmt.parse(rpdto.getEntityRP().getEmissaoNF()));
        }

        EntityRP eRp = rpdto.getEntityRP();
        validarNFDuplicada(eRp);

        if (eRp.getFavorecido() == null) {
            eRp.setFavorecido("SEM FAVORECIDO");
            eRp.setDocumento("SEM DOCUMENTO");
        }

        double total = rpdto.getRpitems().stream()
                .mapToDouble(EntityRPItems::getValor)
                .sum();

        if (eRp.getContaprovisao() != null) {
            eRp.setContaexecucao(total - eRp.getContaprovisao());
        }

        aplicarFormasPagamento(eRp);
        definirCamposIniciaisRP(eRp, user, dataemissao, datapagamento, datacriacao, emissaoNF, total);
        gerarId(eRp, datapagamento);
        adicionarItens(eRp, rpdto.getRpitems());
        adicionarAnexos(eRp, files);
        atualizarFavorecido(rpdto);

        if (rpdto.getRateioIds() != null && !rpdto.getRateioIds().isEmpty()) {
            eRp.setRateioCentrosDeCusto(new HashSet<>(cencRepository.findAllById(rpdto.getRateioIds())));
        }

        return ResponseEntity.ok(rpRepository.save(eRp));
    }

    public EntityRP edit(String id, RPDTO rpdto, User user) {
        EntityRP rp = rpRepository.findByid(id);
        if (rp == null) throw new RuntimeException("RP não encontrada: " + id);

        EntityRP rpAntiga = auditService.copiarRP(rp);
        Map<Integer, EntityRPItems> itensAntigos = rp.getRpitems().stream()
                .filter(item -> item.getId() != null)
                .collect(Collectors.toMap(EntityRPItems::getId, auditService::copiarItem));

        EntityProjects projetoAntigo = rp.getProjeto();
        EntityRubrica rubricaAntiga = rp.getRubrica();
        EntityClasseFinanceira classeAntiga = rp.getClassefinanceira();
        long count = rp.getCount();

        dtoToEntityRP.updateEntityFromDTO(rpdto.getEntityRP(), rp);
        atualizarItens(rp, rpdto.getRpitems());
        atualizarRubricaEClasse(rp, rpdto, projetoAntigo, rubricaAntiga, classeAntiga);
        atualizarPagamento(rp, rpdto);

        rp.setRejectedreason(null);
        rp.setLancamentoCompras(null);
        rp.setRejected(null);
        rp.setStatus(false);
        rp.setAprovacaorh(null);
        rp.setCount(count);

        if (rpdto.getRateioIds() != null) {
            rp.setRateioCentrosDeCusto(rpdto.getRateioIds().isEmpty()
                ? new HashSet<>()
                : new HashSet<>(cencRepository.findAllById(rpdto.getRateioIds())));
        }

        EntityRP rpSalva = rpRepository.save(rp);

        List<String> alteracoes = auditService.rastrearAlteracoes(rpAntiga, rpSalva, itensAntigos);
        if (!alteracoes.isEmpty()) {
            String actionHistory = String.join("; ", alteracoes);
            if (actionHistory.length() > 250) actionHistory = actionHistory.substring(0, 247) + "...";
            logService.log("Edição de RP", rpSalva.getId(), user.getUsername(), user.getName(), null, actionHistory);
        }

        return rpSalva;
    }

    public EntityRP cancel(String id, User user) {
        EntityRP rp = rpRepository.findByid(id);
        if (!user.getProject().equals("MATRIZ")) {
            rp.setProntoParaAprovacaoProjeto(null);
        } else {
            rp.setAprovacaomatriz(null);
        }
        rp.setStatus(true);
        rp.setRejected(false);
        rp.setRejectedreason("");
        return rpRepository.save(rp);
    }

    public EntityRP saveModel(String id, String name) {
        EntityRP rp = rpRepository.findByid(id);
        rp.setModelname(name);
        rp.setSaved(true);
        return rpRepository.save(rp);
    }

    public EntityRP deleteModel(String id) {
        EntityRP rp = rpRepository.findByid(id);
        rp.setModelname(null);
        rp.setSaved(false);
        return rpRepository.save(rp);
    }

    public EntityRP addSignature(String id, Boolean type, User user) {
        String today = new SimpleDateFormat("dd/MM/yyyy").format(new Date());
        EntityRP rp = rpRepository.findByid(id);
        if (type) {
            rp.setRp_signature1(user.getId());
            if (rp.getRp_signature2() != null) rp.setDataaprovacao(today);
        } else {
            rp.setRp_signature2(user.getId());
            if (rp.getRp_signature1() != null) rp.setDataaprovacao(today);
        }
        return rpRepository.save(rp);
    }

    public EntityRP addFiles(String id, @Nullable MultipartFile[] files) throws IOException {
        EntityRP rp = rpRepository.findByid(id);
        List<EntityRPAnexos> anexos = new ArrayList<>();
        if (files != null) {
            for (MultipartFile file : files) {
                EntityRPAnexos anexo = new EntityRPAnexos();
                anexo.setEntityRP(rp);
                anexo.setAnexo(file.getBytes());
                anexo.setContentType(file.getContentType());
                anexo.setOriginalFilename(file.getOriginalFilename());
                anexo.setFileSize(file.getSize());
                anexos.add(anexo);
            }
            rp.setRpanexos(anexos);
        }
        rp.setStatus(false);
        rp.setRejected(false);
        rp.setRejectedreason(null);
        return rpRepository.save(rp);
    }

    public EntityRPAnexos editAnexo(Integer id, MultipartFile file) throws IOException {
        rpAnexosRepository.updateAnexoData(id, file.getBytes(), file.getContentType(), file.getOriginalFilename(), file.getSize());
        return rpAnexosRepository.findById(id).orElseThrow();
    }

    public void deleteFile(Integer id) {
        EntityRPAnexos anexo = rpAnexosRepository.getReferenceById(id);
        rpAnexosRepository.delete(anexo);
    }

    private void validarNFDuplicada(EntityRP eRp) {
        if (eRp.getNotafiscal() == null || eRp.getParcela() != null) return;
        boolean nfDuplicada = rpRepository.findByfavorecido(eRp.getFavorecido()).stream()
                .filter(rp -> !Boolean.TRUE.equals(rp.getStatus()))
                .anyMatch(rp -> Objects.equals(rp.getNotafiscal(), eRp.getNotafiscal()));
        if (nfDuplicada) throw new NFException("NF já existente para este favorecido");
    }

    private void aplicarFormasPagamento(EntityRP eRp) {
        if ("PIX".equals(eRp.getPagamento())) {
            eRp.setAnexo("PIX: " + eRp.getAnexo());
            eRp.setBanco_n(""); eRp.setBanco_nome(""); eRp.setAgencia_n(""); eRp.setAgencia_nome(""); eRp.setCc_n("");
        } else if ("CRÉDITO EM C/C".equals(eRp.getPagamento())) {
            eRp.setAnexo("");
        } else {
            eRp.setAnexo(""); eRp.setBanco_n(""); eRp.setBanco_nome(""); eRp.setAgencia_n(""); eRp.setAgencia_nome(""); eRp.setCc_n("");
        }
    }

    private void definirCamposIniciaisRP(EntityRP eRp, User user,
            String dataemissao, String datapagamento,
            String datacriacao, String emissaoNF, double total) {

        String userProject = user.getProject();
        eRp.setProjetoEmitido(userProject != null && userProject.startsWith("MATRIZ") ? "MATRIZ" : userProject);
        eRp.setDepartment(eRp.getDepartment() != null ? eRp.getDepartment() : user.getDepartment());

        eRp.setAprovacaoAdministrativo(false);
        eRp.setAprovacaoCompras(false);
        eRp.setAprovacaoContratos(false);
        eRp.setAprovacaoOrcamento(false);
        eRp.setAprovacaorh(null);
        eRp.setRp_signature1(null);
        eRp.setRp_signature2(user.getId());
        eRp.setRp_signature_contratos(null);
        eRp.setDataAprovacaoAdministrativo(null);
        eRp.setDataAprovacaoCompras(null);
        eRp.setDataAprovacaoContratos(null);
        eRp.setDataAprovacaoOrcamento(null);
        eRp.setDataAprovacaoRH(null);
        eRp.setLancamentoCompras(false);
        eRp.setDatacriacao(datacriacao);
        eRp.setTotal(total);
        eRp.setDataemissao(dataemissao);
        eRp.setDatapagamento(datapagamento);
        eRp.setFinanceirostatus("Em aberto");
        eRp.setStatus(false);
        eRp.setSaved(false);
        eRp.setModelname(null);
        eRp.setEmissaoNF(emissaoNF);

        if (emissaoNF != null && eRp.getNotafiscal() != null) {
            eRp.setDesc("NF: " + eRp.getNotafiscal() + '\n'
                    + "Emissão da NF: " + emissaoNF + '\n' + eRp.getDesc());
        }
    }

    private void gerarId(EntityRP eRp, String datapagamento) throws Exception {
        String cDate = new SimpleDateFormat("yyyyMM")
                .format(new SimpleDateFormat("dd/MM/yyyy").parse(datapagamento));
        EntityRP ultimo = rpRepository.findTopByOrderByCountDesc();
        long count = ultimo != null ? ultimo.getCount() + 1 : 1;
        eRp.setCount(count);
        eRp.setId("RP" + cDate + "-" + count);
    }

    private void adicionarItens(EntityRP eRp, List<EntityRPItems> rpItems) {
        List<EntityRPItems> itens = new ArrayList<>();
        for (EntityRPItems item : rpItems) {
            item.setId(null);
            item.setEntityRP(eRp);
            itens.add(item);
        }
        eRp.setRpitems(itens);
    }

    private void adicionarAnexos(EntityRP eRp, @Nullable MultipartFile[] files) throws IOException {
        if (files == null) return;
        List<EntityRPAnexos> anexos = new ArrayList<>();
        for (MultipartFile file : files) {
            EntityRPAnexos anexo = new EntityRPAnexos();
            anexo.setEntityRP(eRp);
            anexo.setAnexo(file.getBytes());
            anexo.setContentType(file.getContentType());
            anexo.setOriginalFilename(file.getOriginalFilename());
            anexo.setFileSize(file.getSize());
            anexos.add(anexo);
        }
        eRp.setRpanexos(anexos);
    }

    private void atualizarFavorecido(RPDTO rpdto) {
        EntityRP eRp = rpdto.getEntityRP();
        if (eRp.getDocumento() == null) return;
        EntityRPRecipient recipient = recipientsRepository.findBydocument(eRp.getDocumento());
        if (recipient == null) return;
        if ("PIX".equals(eRp.getPagamento())) {
            recipient.setPix(eRp.getAnexo());
        } else if ("CRÉDITO EM C/C".equals(eRp.getPagamento())) {
            recipient.setCredito_banco_n(eRp.getBanco_n());
            recipient.setCredito_banco_nome(eRp.getBanco_nome());
            recipient.setCredito_agencia_n(eRp.getAgencia_n());
            recipient.setCredito_agencia_nome(eRp.getAgencia_nome());
            recipient.setCredito_cc_n(eRp.getCc_n());
        }
        recipient.setLastpayment(eRp.getPagamento());
        rpRecipientController.changeRecipient(recipient);
    }

    private void atualizarItens(EntityRP rp, List<EntityRPItems> itensDto) {
        if (itensDto == null) return;
        Set<Integer> dtoIds = itensDto.stream()
                .map(EntityRPItems::getId)
                .filter(Objects::nonNull)
                .collect(Collectors.toSet());

        rp.getRpitems().removeIf(item -> item.getId() != null && !dtoIds.contains(item.getId()));

        for (EntityRPItems dtoItem : itensDto) {
            if (dtoItem.getId() == null) {
                dtoItem.setEntityRP(rp);
                rp.getRpitems().add(dtoItem);
            } else {
                EntityRPItems entityItem = rp.getRpitems().stream()
                        .filter(i -> i.getId().equals(dtoItem.getId()))
                        .findFirst()
                        .orElseThrow(() -> new RuntimeException("Item não encontrado: " + dtoItem.getId()));
                rpItemMapper.updateWithEntityRP(dtoItem, entityItem, rp);
            }
        }

        double total = rp.getRpitems().stream()
                .map(EntityRPItems::getValor)
                .filter(Objects::nonNull)
                .mapToDouble(Double::doubleValue)
                .sum();
        rp.setTotal(total);
    }

    private void atualizarRubricaEClasse(EntityRP rp, RPDTO rpdto,
            EntityProjects projetoAntigo, EntityRubrica rubricaAntiga, EntityClasseFinanceira classeAntiga) {

        EntityRP dto = rpdto.getEntityRP();
        boolean projetoMudou = projetoAntigo != null && dto.getProjeto() != null
                && !Objects.equals(projetoAntigo.getId(), dto.getProjeto().getId());

        if (dto.getRubrica() != null) {
            rp.setRubrica(rubricaRepository.getReferenceById(dto.getRubrica().getId()));
        } else {
            rp.setRubrica(projetoMudou ? null : rubricaAntiga);
        }

        if (dto.getClassefinanceira() != null) {
            rp.setClassefinanceira(classeFinanceiraRepository.getReferenceById(dto.getClassefinanceira().getId()));
        } else {
            rp.setClassefinanceira(projetoMudou ? null : classeAntiga);
        }
    }

    private void atualizarPagamento(EntityRP rp, RPDTO rpdto) {
        String pagamento = rpdto.getEntityRP().getPagamento();
        if (pagamento == null) return;
        if ("PIX".equals(pagamento)) {
            String chave = rpdto.getEntityRP().getAnexo() != null ? rpdto.getEntityRP().getAnexo() : "";
            if (chave.startsWith("PIX: ")) chave = chave.substring(5);
            rp.setAnexo("PIX: " + chave);
            rp.setAgencia_n(""); rp.setAgencia_nome(""); rp.setBanco_n(""); rp.setBanco_nome(""); rp.setCc_n("");
        } else if ("CRÉDITO EM C/C".equals(pagamento)) {
            rp.setAnexo("");
        } else {
            rp.setAgencia_n(""); rp.setAgencia_nome(""); rp.setBanco_n(""); rp.setBanco_nome(""); rp.setCc_n(""); rp.setAnexo("");
        }
    }
}
