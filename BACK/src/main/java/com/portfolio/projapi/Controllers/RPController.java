package com.portfolio.projapi.Controllers;

import java.io.IOException;
import java.lang.reflect.Field;
import java.math.BigInteger;
import java.text.ParseException;
import java.text.SimpleDateFormat;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Calendar;
import java.util.Comparator;
import java.util.Date;
import java.util.List;
import java.util.stream.Collectors;

import javax.servlet.http.HttpServletRequest;
import javax.swing.text.html.parser.Entity;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.http.ResponseEntity;
import org.springframework.lang.Nullable;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.portfolio.projapi.DTOs.RPDTO;
import com.portfolio.projapi.Utils.ProjectGroupUtils;
import com.portfolio.projapi.DTOs.RPEndpointAdaltoDTO;
import com.portfolio.projapi.LogService.CustomLog;
import com.portfolio.projapi.Models.EntityRP;
import com.portfolio.projapi.Models.EntityRPAnexos;
import com.portfolio.projapi.Repositories.RPAnexosRepository;
import com.portfolio.projapi.Repositories.RPRepository;
import com.portfolio.projapi.Security.Models.User;
import com.portfolio.projapi.Security.Repositories.UserRepository;
import com.portfolio.projapi.Services.RPApprovalService;
import com.portfolio.projapi.Services.RPService;

@RestController
@RequestMapping(value = "/rp")
public class RPController {

    private static final Logger log = LoggerFactory.getLogger(RPController.class);

    @Autowired
    private RPRepository rpRepository;
    @Autowired
    private RPAnexosRepository rpAnexosRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private RPService rpService;
    @Autowired
    private RPApprovalService rpApprovalService;

    private User getCurrentUser() {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        return (User) userRepository.findByUsername(auth.getName());
    }

    @GetMapping()
    public Page<EntityRP> findAll(@RequestParam int page) {
        Sort sort = Sort.by("count").descending();
        Pageable pageable = PageRequest.of(page, 50, sort);
        return rpRepository.findAll(pageable);
    }

    @GetMapping(value = "/searchbyid/{id}")
    public EntityRP getSpecificRP(@PathVariable String id) {
        return rpRepository.findByid(id);
    }

    @GetMapping("/financeirorps/{id}")
    public List<EntityRPAnexos> findRPById(@PathVariable String id) {
        return rpAnexosRepository.findAnexosList(id);
    }

    @GetMapping(value = "/savedrps")
    public List<EntityRP> getSavedRPs() {
        return rpRepository.findBySavedRPs();
    }

    @GetMapping(value = "/rh/aprovacao")
    public List<EntityRP> getRPfromRH() {
        SimpleDateFormat dateFormat = new SimpleDateFormat("dd/MM/yyyy");
        List<EntityRP> rh = rpRepository.findByRHAprovacao();
        rh.sort((a, b) -> {
            try {
                return dateFormat.parse(a.getDataemissao()).compareTo(dateFormat.parse(b.getDataemissao()));
            } catch (ParseException e) {
                log.warn("Erro ao parsear data", e);
            }
            return 0;
        });
        return rh;
    }

    @GetMapping(value = "/administrativo/aprovacao")
    public List<EntityRP> getRPfromAdministrativo(HttpServletRequest servletRequest) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        User user = (User) userRepository.findByUsername(username);
        boolean userIsMatriz = user.getProject().startsWith("MATRIZ");
        String matrizSubProject = userIsMatriz && user.getProject().contains(":")
                ? user.getProject().split(":")[1]
                : null;
        SimpleDateFormat dateFormat = new SimpleDateFormat("dd/MM/yyyy");
        List<EntityRP> administrativo = rpRepository.findByAdministrativoAprovacao();
        administrativo = administrativo.stream().filter(
                rp -> !user.getProject().contains("MATRIZ")
                        ? ProjectGroupUtils.sameGroup(user.getProject(), rp.getProjetoEmitido())
                                && !Boolean.TRUE.equals(rp.getAprovacaoAdministrativo())
                                && Boolean.TRUE.equals(rp.getProntoParaAprovacaoProjeto())
                        : matrizSubProject != null
                                ? "MATRIZ".equals(rp.getProjetoEmitido())
                                        && rp.getProjeto() != null
                                        && ProjectGroupUtils.sameGroup(matrizSubProject, rp.getProjeto().getName())
                                        ? !Boolean.TRUE.equals(rp.getAprovacaoAdministrativo())
                                                && Boolean.TRUE.equals(rp.getAprovacaomatriz())
                                        : ProjectGroupUtils.sameGroup(matrizSubProject, rp.getProjetoEmitido())
                                                && !Boolean.TRUE.equals(rp.getAprovacaoGerenciaMatriz())
                                                && Boolean.TRUE.equals(rp.getAprovacaoAdministrativo())
                                                && Boolean.TRUE.equals(rp.getAprovacaomatriz())
                                : "MATRIZ".equals(rp.getProjetoEmitido())
                                        ? !Boolean.TRUE.equals(rp.getAprovacaoAdministrativo())
                                                && Boolean.TRUE.equals(rp.getAprovacaomatriz())
                                        : !Boolean.TRUE.equals(rp.getAprovacaoGerenciaMatriz())
                                                && Boolean.TRUE.equals(rp.getAprovacaoAdministrativo())
                                                && Boolean.TRUE.equals(rp.getAprovacaomatriz()))
                .collect(Collectors.toList());
        administrativo.sort((a, b) -> {
            try {
                return dateFormat.parse(a.getDataemissao()).compareTo(dateFormat.parse(b.getDataemissao()));
            } catch (ParseException e) {
                e.printStackTrace();
            }
            return 0;
        });
        return administrativo;
    }

    @GetMapping(value = "/compras/aprovacao")
    public List<EntityRP> getRPfromCompras(HttpServletRequest servletRequest) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        String username = auth.getName();
        User user = (User) userRepository.findByUsername(username);
        boolean userIsMatrizCompras = user.getProject().startsWith("MATRIZ");
        String matrizSubProjectCompras = userIsMatrizCompras && user.getProject().contains(":")
                ? user.getProject().split(":")[1]
                : null;
        SimpleDateFormat dateFormat = new SimpleDateFormat("dd/MM/yyyy");
        List<EntityRP> Compras = rpRepository.findByComprasAprovacao();
        Compras = Compras.stream().filter(
                rp -> !userIsMatrizCompras
                        ? ProjectGroupUtils.sameGroup(user.getProject(), rp.getProjetoEmitido())
                                && !Boolean.TRUE.equals(rp.getAprovacaoCompras())
                                && Boolean.TRUE.equals(rp.getProntoParaAprovacaoProjeto())
                        : matrizSubProjectCompras != null
                                ? "MATRIZ".equals(rp.getProjetoEmitido())
                                        && rp.getProjeto() != null
                                        && ProjectGroupUtils.sameGroup(matrizSubProjectCompras, rp.getProjeto().getName())
                                        ? !Boolean.TRUE.equals(rp.getAprovacaoCompras())
                                                && Boolean.TRUE.equals(rp.getAprovacaomatriz())
                                        : ProjectGroupUtils.sameGroup(matrizSubProjectCompras, rp.getProjetoEmitido())
                                                && !Boolean.TRUE.equals(rp.getAprovacaoGerenciaMatriz())
                                                && Boolean.TRUE.equals(rp.getAprovacaoCompras())
                                                && Boolean.TRUE.equals(rp.getAprovacaomatriz())
                                : "MATRIZ".equals(rp.getProjetoEmitido())
                                        ? !Boolean.TRUE.equals(rp.getAprovacaoCompras())
                                                && Boolean.TRUE.equals(rp.getAprovacaomatriz())
                                        : !Boolean.TRUE.equals(rp.getAprovacaoGerenciaMatriz())
                                                && Boolean.TRUE.equals(rp.getAprovacaoCompras())
                                                && Boolean.TRUE.equals(rp.getAprovacaomatriz()))
                .collect(Collectors.toList());
        Compras.sort((a, b) -> {
            try {
                return dateFormat.parse(a.getDataemissao()).compareTo(dateFormat.parse(b.getDataemissao()));
            } catch (ParseException e) {
                e.printStackTrace();
            }
            return 0;
        });
        return Compras;
    }

    @GetMapping(value = "/administrativo/projeto")
    public Page<EntityRP> getRPAdministrativoProjeto(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "") String filterType,
            @RequestParam(defaultValue = "") String filterSearch) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = (User) userRepository.findByUsername(auth.getName());
        List<EntityRP> list = rpRepository.findByAdministrativoProjeto();
        if (!user.getProject().contains("MATRIZ")) {
            list = list.stream()
                .filter(rp -> ProjectGroupUtils.sameGroup(user.getProject(), rp.getProjetoEmitido()))
                .collect(Collectors.toList());
        }
        if (!filterSearch.isEmpty()) {
            switch (filterType) {
                case "Número da RP":
                    list = list.stream().filter(rp -> rp.getId() != null && rp.getId().toUpperCase().contains(filterSearch)).collect(Collectors.toList()); break;
                case "Nota Fiscal":
                    list = list.stream().filter(rp -> rp.getNotafiscal() != null && rp.getNotafiscal().toString().contains(filterSearch)).collect(Collectors.toList()); break;
                case "Projeto":
                    list = list.stream().filter(rp -> rp.getProjeto() != null && rp.getProjeto().getName().toUpperCase().contains(filterSearch)).collect(Collectors.toList()); break;
                case "Centro de custos":
                    list = list.stream().filter(rp -> rp.getCentrodecustos() != null && rp.getCentrodecustos().getName().toUpperCase().contains(filterSearch)).collect(Collectors.toList()); break;
                case "Rubrica":
                    list = list.stream().filter(rp -> rp.getRubrica() != null && rp.getRubrica().getName().toUpperCase().contains(filterSearch)).collect(Collectors.toList()); break;
                case "Classe Financeira":
                    list = list.stream().filter(rp -> rp.getClassefinanceira() != null && rp.getClassefinanceira().getName().toUpperCase().contains(filterSearch)).collect(Collectors.toList()); break;
                case "Feito por":
                    list = list.stream().filter(rp -> rp.getDatacriacao() != null && rp.getDatacriacao().toUpperCase().contains(filterSearch)).collect(Collectors.toList()); break;
                default:
                    list = list.stream().filter(rp -> rp.getFavorecido() != null && rp.getFavorecido().toUpperCase().contains(filterSearch)).collect(Collectors.toList()); break;
            }
        }
        Pageable pageable = PageRequest.of(page, 50);
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), list.size());
        return new PageImpl<>(list.subList(start, end), pageable, list.size());
    }

    @GetMapping(value = "/compras/projeto")
    public Page<EntityRP> getRPComprasProjeto(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "") String filterType,
            @RequestParam(defaultValue = "") String filterSearch) {
        Authentication auth = SecurityContextHolder.getContext().getAuthentication();
        User user = (User) userRepository.findByUsername(auth.getName());
        List<EntityRP> list = rpRepository.findByComprasProjeto();
        if (!user.getProject().contains("MATRIZ")) {
            list = list.stream()
                .filter(rp -> ProjectGroupUtils.sameGroup(user.getProject(), rp.getProjetoEmitido()))
                .collect(Collectors.toList());
        }
        if (!filterSearch.isEmpty()) {
            switch (filterType) {
                case "Número da RP":
                    list = list.stream().filter(rp -> rp.getId() != null && rp.getId().toUpperCase().contains(filterSearch)).collect(Collectors.toList()); break;
                case "Nota Fiscal":
                    list = list.stream().filter(rp -> rp.getNotafiscal() != null && rp.getNotafiscal().toString().contains(filterSearch)).collect(Collectors.toList()); break;
                case "Projeto":
                    list = list.stream().filter(rp -> rp.getProjeto() != null && rp.getProjeto().getName().toUpperCase().contains(filterSearch)).collect(Collectors.toList()); break;
                case "Centro de custos":
                    list = list.stream().filter(rp -> rp.getCentrodecustos() != null && rp.getCentrodecustos().getName().toUpperCase().contains(filterSearch)).collect(Collectors.toList()); break;
                case "Rubrica":
                    list = list.stream().filter(rp -> rp.getRubrica() != null && rp.getRubrica().getName().toUpperCase().contains(filterSearch)).collect(Collectors.toList()); break;
                case "Classe Financeira":
                    list = list.stream().filter(rp -> rp.getClassefinanceira() != null && rp.getClassefinanceira().getName().toUpperCase().contains(filterSearch)).collect(Collectors.toList()); break;
                case "Feito por":
                    list = list.stream().filter(rp -> rp.getDatacriacao() != null && rp.getDatacriacao().toUpperCase().contains(filterSearch)).collect(Collectors.toList()); break;
                default:
                    list = list.stream().filter(rp -> rp.getFavorecido() != null && rp.getFavorecido().toUpperCase().contains(filterSearch)).collect(Collectors.toList()); break;
            }
        }
        Pageable pageable = PageRequest.of(page, 50);
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), list.size());
        return new PageImpl<>(list.subList(start, end), pageable, list.size());
    }

    @GetMapping(value = "/contratos/aprovacao")
    public List<EntityRP> getRPfromContratos() {
        SimpleDateFormat dateFormat = new SimpleDateFormat("dd/MM/yyyy");
        List<EntityRP> contratos = rpRepository.findByContratosAprovacao();
        contratos.sort((a, b) -> {
            try {
                return dateFormat.parse(a.getDataemissao()).compareTo(dateFormat.parse(b.getDataemissao()));
            } catch (ParseException e) {
                log.warn("Erro ao parsear data", e);
            }
            return 0;
        });
        return contratos;
    }

    @GetMapping(value = "/contratos/rastreio")
    public Page<EntityRP> getRPContratosRastreio(
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "") String filterType,
            @RequestParam(defaultValue = "") String filterSearch) {

        List<EntityRP> list = rpRepository.findByContratosRastreio();

        if (!filterSearch.isEmpty()) {
            switch (filterType) {
                case "Número da RP":
                    list = list.stream().filter(rp -> rp.getId() != null
                            && rp.getId().toUpperCase().contains(filterSearch)).collect(Collectors.toList());
                    break;
                case "Nota Fiscal":
                    list = list.stream().filter(rp -> rp.getNotafiscal() != null
                            && rp.getNotafiscal().toString().contains(filterSearch)).collect(Collectors.toList());
                    break;
                case "Projeto":
                    list = list.stream().filter(rp -> rp.getProjeto() != null
                            && rp.getProjeto().getName().toUpperCase().contains(filterSearch)).collect(Collectors.toList());
                    break;
                case "Centro de custos":
                    list = list.stream().filter(rp -> rp.getCentrodecustos() != null
                            && rp.getCentrodecustos().getName().toUpperCase().contains(filterSearch)).collect(Collectors.toList());
                    break;
                case "Rubrica":
                    list = list.stream().filter(rp -> rp.getRubrica() != null
                            && rp.getRubrica().getName().toUpperCase().contains(filterSearch)).collect(Collectors.toList());
                    break;
                case "Classe Financeira":
                    list = list.stream().filter(rp -> rp.getClassefinanceira() != null
                            && rp.getClassefinanceira().getName().toUpperCase().contains(filterSearch)).collect(Collectors.toList());
                    break;
                case "Feito por":
                    list = list.stream().filter(rp -> rp.getDatacriacao() != null
                            && rp.getDatacriacao().toUpperCase().contains(filterSearch)).collect(Collectors.toList());
                    break;
                default:
                    list = list.stream().filter(rp -> rp.getFavorecido() != null
                            && rp.getFavorecido().toUpperCase().contains(filterSearch)).collect(Collectors.toList());
                    break;
            }
        }

        Pageable pageable = PageRequest.of(page, 50);
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), list.size());
        return new PageImpl<>(list.subList(start, end), pageable, list.size());
    }

    @GetMapping(value = "/orcamento/aprovacao")
    public Page<EntityRP> getRPfromOrcamento(@RequestParam String filterType, String filterSearch,
            int page, int days, String startDate, String endDate, String filter,
            String role, String department, String sortColumn, Boolean order) {

        SimpleDateFormat dateFormat = new SimpleDateFormat("dd/MM/yyyy");
        List<EntityRP> list = rpRepository.findByOrcamentoAprovacao();
        list.sort((a, b) -> {
            try {
                return dateFormat.parse(a.getDataemissao()).compareTo(dateFormat.parse(b.getDataemissao()));
            } catch (ParseException e) {
                log.warn("Erro ao parsear data", e);
            }
            return 0;
        });

        switch (filterType) {
            case "Favorecido":
                list = list.stream().filter(rp -> rp.getFavorecido() != null
                        && rp.getFavorecido().toUpperCase().contains(filterSearch)).collect(Collectors.toList());
                break;
            case "Numero da RP":
                list = list.stream().filter(rp -> rp.getId().contains(filterSearch)).collect(Collectors.toList());
                break;
            case "Centro de custos":
                list = list.stream().filter(rp -> rp.getCentrodecustos() != null
                        && rp.getCentrodecustos().getName().toUpperCase().contains(filterSearch))
                        .collect(Collectors.toList());
                break;
            case "Projeto":
                list = list.stream().filter(rp -> rp.getProjeto() != null
                        && rp.getProjeto().getName().toUpperCase().contains(filterSearch)).collect(Collectors.toList());
                break;
            case "Rubrica":
                list = list.stream().filter(rp -> rp.getRubrica() != null
                        && rp.getRubrica().getName().toUpperCase().contains(filterSearch)).collect(Collectors.toList());
                break;
            case "Classe Financeira":
                list = list.stream().filter(rp -> rp.getClassefinanceira() != null
                        && rp.getClassefinanceira().getName().toUpperCase().contains(filterSearch))
                        .collect(Collectors.toList());
                break;
            case "Feito por":
                list = list.stream().filter(rp -> rp.getDatacriacao() != null
                        && rp.getDatacriacao().toUpperCase().contains(filterSearch)).collect(Collectors.toList());
                break;
            case "Nota fiscal":
                list = list.stream().filter(rp -> {
                    BigInteger nf = rp.getNotafiscal();
                    return nf != null && nf.toString().contains(filterSearch);
                }).collect(Collectors.toList());
                break;
            default:
                break;
        }

        list = sortList(list, sortColumn, order, dateFormat);

        Calendar calendar = Calendar.getInstance();
        calendar.add(Calendar.DAY_OF_MONTH, -days);
        Date daysBefore = calendar.getTime();
        if (days != 0 && days != 4) {
            list = list.stream().filter(rp -> {
                try {
                    return !dateFormat.parse(rp.getDataemissao()).before(daysBefore);
                } catch (ParseException e) {
                    return true;
                }
            }).collect(Collectors.toList());
        } else if (days == 4) {
            list = list.stream().filter(rp -> {
                try {
                    Date inicio = dateFormat.parse(startDate);
                    Date fim = dateFormat.parse(endDate);
                    Date datarp = dateFormat.parse(rp.getDataemissao());
                    return datarp.compareTo(inicio) >= 0 && datarp.compareTo(fim) <= 0;
                } catch (ParseException e) {
                    return true;
                }
            }).collect(Collectors.toList());
        }

        list.removeIf(rp -> (rp.getStatus() && !Boolean.TRUE.equals(rp.getRejected()))
                || (Boolean.TRUE.equals(rp.getRejected()) && !"ORCAMENTO".equals(rp.getRejectedsetor())));

        if (department != null && !department.isEmpty()) {
            list = list.stream()
                    .filter(rp -> department.equalsIgnoreCase(rp.getDepartment()))
                    .collect(Collectors.toList());
        }

        Pageable pageable = PageRequest.of(page, 50);
        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), list.size());
        return new PageImpl<>(list.subList(start, end), pageable, list.size());
    }

    @GetMapping(value = "/financeirorps")
    public Page<EntityRP> getFinanceiroRPs(@RequestParam String filterType, int page, int days,
            String startDate, String endDate, String filter, String sortColumn, Boolean order, String status)
            throws Exception {

        SimpleDateFormat dateFormat = new SimpleDateFormat("dd/MM/yyyy");
        Calendar calendar = Calendar.getInstance();
        Calendar calendarToday = Calendar.getInstance();
        Date today = calendarToday.getTime();
        calendar.add(Calendar.DAY_OF_MONTH, +days);
        Date daysAfter = calendar.getTime();

        List<EntityRP> filtered = rpRepository.findAllFinanceiroRPs(status);
        switch (filterType) {
            case "Favorecido":
                filtered = filtered.stream().filter(rp -> rp.getFavorecido() != null
                        && rp.getFavorecido().contains(filter)).collect(Collectors.toList());
                break;
            case "Numero da RP":
                filtered = filtered.stream().filter(rp -> rp.getId().contains(filter)).collect(Collectors.toList());
                break;
            case "Centro de custos":
                filtered = filtered.stream().filter(rp -> rp.getCentrodecustos() != null
                        && rp.getCentrodecustos().getName().contains(filter)).collect(Collectors.toList());
                break;
            case "Projeto":
                filtered = filtered.stream().filter(rp -> rp.getProjeto() != null
                        && rp.getProjeto().getName().contains(filter)).collect(Collectors.toList());
                break;
            case "Rubrica":
                filtered = filtered.stream().filter(rp -> rp.getRubrica() != null
                        && (rp.getRubrica().getName().contains(filter)
                                || rp.getRubrica().getCode().contains(filter)))
                        .collect(Collectors.toList());
                break;
            case "Classe Financeira":
                filtered = filtered.stream().filter(rp -> rp.getClassefinanceira() != null
                        && (rp.getClassefinanceira().getName().contains(filter)
                                || rp.getClassefinanceira().getCode().contains(filter)))
                        .collect(Collectors.toList());
                break;
            case "Feito por":
                filtered = filtered.stream().filter(rp -> rp.getDatacriacao().toUpperCase().contains(filter))
                        .collect(Collectors.toList());
                break;
            case "Nota fiscal":
                filtered = filtered.stream().filter(rp -> rp.getNotafiscal() != null
                        && rp.getNotafiscal().toString().contains(filter)).collect(Collectors.toList());
                break;
            default:
                throw new Exception("Tipo de filtro inválido: " + filterType);
        }

        filtered = sortFinanceiroList(filtered, sortColumn, order, dateFormat);

        filtered = filtered.stream().filter(
                rp -> !Boolean.TRUE.equals(rp.getStatus())
                        && ((Boolean.TRUE.equals(rp.getAprovacaoAdministrativo())
                                && Boolean.TRUE.equals(rp.getAprovacaoContratos()))
                                || Boolean.TRUE.equals(rp.getAprovacaoCompras())
                                || Boolean.TRUE.equals(rp.getAprovacaorh()))
                        && Boolean.TRUE.equals(rp.getAprovacaoOrcamento()))
                .collect(Collectors.toList());

        Pageable pageable = PageRequest.of(page, 50);
        List<EntityRP> finalList = new ArrayList<>();

        if (days != 0 && days != 4) {
            for (EntityRP rp : filtered) {
                Date cDate = dateFormat.parse(rp.getDatapagamento());
                if (!cDate.before(today) && !cDate.after(daysAfter))
                    finalList.add(rp);
            }
        } else if (days == 4) {
            for (EntityRP rp : filtered) {
                Date cDate = dateFormat.parse(rp.getDatapagamento());
                if ((cDate.before(dateFormat.parse(endDate)) || cDate.compareTo(dateFormat.parse(endDate)) == 0)
                        && (cDate.after(dateFormat.parse(startDate))
                                || cDate.compareTo(dateFormat.parse(startDate)) == 0)) {
                    finalList.add(rp);
                }
            }
        } else {
            finalList = filtered;
        }

        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), finalList.size());
        return new PageImpl<>(finalList.subList(start, end), pageable, finalList.size());
    }

    @GetMapping(value = "/search")
    public Page<EntityRP> findRPByParam(HttpServletRequest httpServletRequest,
            @RequestParam String filterType, String filterSearch, int page, int days,
            String startDate, String endDate, String filter, String role, String department,
            String sortColumn, Boolean order) throws Exception {

        User user = getCurrentUser();
        boolean userIsMatriz = user.getProject().startsWith("MATRIZ");
        String matrizSubProject = userIsMatriz && user.getProject().contains(":")
                ? user.getProject().split(":")[1]
                : null;
        SimpleDateFormat dateFormat = new SimpleDateFormat("dd/MM/yyyy");
        Calendar calendar = Calendar.getInstance();
        calendar.add(Calendar.DAY_OF_MONTH, -days);
        Date daysBefore = calendar.getTime();
        Pageable pageable = PageRequest.of(page, 50);

        List<EntityRP> filtered = switch (filterType) {
            case "Favorecido" -> switch (department) {
                case "ADMINISTRATIVO" -> rpRepository.findByfavorecidoAdministrativo(filterSearch);
                case "RH" -> rpRepository.findByfavorecidoRH(filterSearch);
                case "COMPRAS" -> rpRepository.findByfavorecidoCompras(filterSearch);
                default -> rpRepository.findByfavorecido(filterSearch);
            };
            case "Numero da RP" -> switch (department) {
                case "ADMINISTRATIVO" -> rpRepository.findByidsAdministrativo(filterSearch);
                case "RH" -> rpRepository.findByidsRH(filterSearch);
                case "COMPRAS" -> rpRepository.findByidsCompras(filterSearch);
                default -> rpRepository.findByids(filterSearch);
            };
            case "Centro de custos" -> switch (department) {
                case "ADMINISTRATIVO" -> rpRepository.findByCCAdministrativo(filterSearch);
                case "RH" -> rpRepository.findByCCRH(filterSearch);
                case "COMPRAS" -> rpRepository.findByCCCompras(filterSearch);
                default -> rpRepository.findByCC(filterSearch);
            };
            case "Projeto" -> switch (department) {
                case "ADMINISTRATIVO" -> rpRepository.findByProjectAdministrativo(filterSearch);
                case "RH" -> rpRepository.findByProjectRH(filterSearch);
                case "COMPRAS" -> rpRepository.findByProjectCompras(filterSearch);
                default -> rpRepository.findByProject(filterSearch);
            };
            case "Rubrica" -> switch (department) {
                case "ADMINISTRATIVO" -> rpRepository.findByRubricaAdministrativo(filterSearch);
                case "RH" -> rpRepository.findByRubricaRH(filterSearch);
                case "COMPRAS" -> rpRepository.findByRubricaCompras(filterSearch);
                default -> rpRepository.findByRubrica(filterSearch);
            };
            case "Classe Financeira" -> switch (department) {
                case "ADMINISTRATIVO" -> rpRepository.findByClasseFinanceiraAdministrativo(filterSearch);
                case "RH" -> rpRepository.findByClasseFinanceiraRH(filterSearch);
                case "COMPRAS" -> rpRepository.findByClasseFinanceiraCompras(filterSearch);
                default -> rpRepository.findByClasseFinanceira(filterSearch);
            };
            case "Feito por" -> switch (department) {
                case "ADMINISTRATIVO" -> rpRepository.findByCreatorAdministrativo(filterSearch);
                case "RH" -> rpRepository.findByCreatorRH(filterSearch);
                case "COMPRAS" -> rpRepository.findByCreatorCompras(filterSearch);
                default -> rpRepository.findByCreator(filterSearch);
            };
            case "Nota fiscal" -> switch (department) {
                case "ADMINISTRATIVO" -> rpRepository.findByNFAdministrativo(filterSearch);
                case "RH" -> rpRepository.findByNFRH(filterSearch);
                case "COMPRAS" -> rpRepository.findByNFCompras(filterSearch);
                default -> rpRepository.findByNF(filterSearch);
            };
            default -> throw new Exception("Tipo de filtro inválido: " + filterType);
        };

        filtered = filtered.stream().filter(
                rp -> (filter.equals("Todos")
                        || (filter.equals("Devolvidas") && userIsMatriz
                                && Boolean.TRUE.equals(rp.getRejected()))
                        || (filter.equals("Devolvidas") && !userIsMatriz
                                && Boolean.TRUE.equals(rp.getRejected()) && !rp.getAprovacaoAdministrativo()))
                        || (filter.equals("Em preparação")
                                && ((userIsMatriz
                                        && !Boolean.TRUE.equals(rp.getAprovacaomatriz()))
                                        || (!userIsMatriz
                                                && !Boolean.TRUE.equals(rp.getProntoParaAprovacaoProjeto()))
                                                && !Boolean.TRUE.equals(rp.getRejected()))
                                && !Boolean.TRUE.equals(rp.getStatus()))
                        || filter.equals("Canceladas") && Boolean.TRUE.equals(rp.getStatus())
                                && !Boolean.TRUE.equals(rp.getRejected()))
                .collect(Collectors.toList());

        filtered = sortList(filtered, sortColumn, order, dateFormat);

        if (user.getDepartment().equals("CONTRATOS")) {
            filtered = filtered.stream().filter(rp -> rp.getDepartment().equals("ADMINISTRATIVO"))
                    .collect(Collectors.toList());
        }
        if (!userIsMatriz) {
            filtered = filtered.stream()
                    .filter(rp -> ProjectGroupUtils.sameGroup(user.getProject(), rp.getProjetoEmitido()))
                    .collect(Collectors.toList());
        } else if (matrizSubProject != null) {
            filtered = filtered.stream()
                    .filter(rp -> {
                        boolean fromMatrizForSubProject = "MATRIZ".equals(rp.getProjetoEmitido())
                                && rp.getProjeto() != null
                                && ProjectGroupUtils.sameGroup(matrizSubProject, rp.getProjeto().getName());
                        boolean fromSubProjectReady = ProjectGroupUtils.sameGroup(matrizSubProject, rp.getProjetoEmitido())
                                && Boolean.TRUE.equals(rp.getProntoParaAprovacaoProjeto())
                                && (Boolean.TRUE.equals(rp.getAprovacaoCompras())
                                        || Boolean.TRUE.equals(rp.getAprovacaoAdministrativo()));
                        return fromMatrizForSubProject || fromSubProjectReady;
                    })
                    .collect(Collectors.toList());
        } else {
            filtered = filtered.stream()
                    .filter(rp -> (Boolean.TRUE.equals(rp.getProntoParaAprovacaoProjeto())
                            && (Boolean.TRUE.equals(rp.getAprovacaoCompras())
                                    || Boolean.TRUE.equals(rp.getAprovacaoAdministrativo()))
                            || "MATRIZ".equals(rp.getProjetoEmitido())))
                    .collect(Collectors.toList());
        }

        List<EntityRP> finalList = new ArrayList<>();
        if (days != 0 && days != 4) {
            for (EntityRP rp : filtered) {
                Date cDate = dateFormat.parse(rp.getDataemissao());
                if (!cDate.before(daysBefore))
                    finalList.add(rp);
            }
        } else if (days == 4) {
            for (EntityRP rp : filtered) {
                Date cDate = dateFormat.parse(rp.getDataemissao());
                if ((cDate.before(dateFormat.parse(endDate)) || cDate.compareTo(dateFormat.parse(endDate)) == 0)
                        && (cDate.after(dateFormat.parse(startDate))
                                || cDate.compareTo(dateFormat.parse(startDate)) == 0)) {
                    finalList.add(rp);
                }
            }
        } else {
            finalList = filtered;
        }

        int start = (int) pageable.getOffset();
        int end = Math.min(start + pageable.getPageSize(), finalList.size());
        return new PageImpl<>(finalList.subList(start, end), pageable, finalList.size());
    }

    @GetMapping(value = "/orcamento/rejectedlist")
    public List<EntityRP> orcamentoRejectedList() {
        return rpRepository.findAll().stream()
                .filter(rp -> rp.getNotificacaoOrcamento() != null)
                .collect(Collectors.toList());
    }

    @GetMapping(value = "/notificacaorejected")
    public List<EntityRP> notificacaoRejected(@RequestParam String setor) {
        DateTimeFormatter formatter = DateTimeFormatter.ofPattern("dd/MM/yyyy");
        List<EntityRP> entityRPs = setor.equals("administrativo")
                ? rpRepository.findAllAdministrativo()
                : rpRepository.findAllCompras();
        entityRPs = entityRPs.stream().filter(rp -> Boolean.TRUE.equals(rp.getRejected())).collect(Collectors.toList());
        entityRPs.sort(
                Comparator.comparing((EntityRP rp) -> LocalDate.parse(rp.getDataemissao(), formatter)).reversed()
                        .thenComparing(Comparator.comparing(EntityRP::getCount).reversed()));
        return entityRPs;
    }

    @GetMapping(value = "/conferencia")
    public List<RPEndpointAdaltoDTO> conferenciaRPs() {
        return rpRepository.findAll().stream().map(RPEndpointAdaltoDTO::new).toList();
    }

    @CustomLog(desc = "Emissão de RP")
    @PostMapping()
    public ResponseEntity<EntityRP> saveRP(@RequestPart RPDTO rpdto,
            @Nullable @RequestPart MultipartFile[] files) throws Exception {
        return rpService.create(rpdto, files, getCurrentUser());
    }

    @PatchMapping(value = "/editar/{id}")
    public EntityRP editRP(@PathVariable String id, @RequestBody RPDTO rpdto) {
        return rpService.edit(id, rpdto, getCurrentUser());
    }

    @CustomLog(desc = "Cancelamento da RP")
    @PatchMapping(value = "/cancel/{id}")
    public EntityRP cancelRP(@PathVariable String id) {
        return rpService.cancel(id, getCurrentUser());
    }

    @PatchMapping(value = "/savemodel/{id}")
    public EntityRP saveModel(@PathVariable String id, @RequestParam String name) {
        return rpService.saveModel(id, name);
    }

    @PatchMapping(value = "/deletemodel/{id}")
    public EntityRP deleteModel(@PathVariable String id) {
        return rpService.deleteModel(id);
    }

    @PatchMapping(value = "/signature/{id}")
    public EntityRP rpSignature(@PathVariable String id, @RequestParam Boolean type) {
        return rpService.addSignature(id, type, getCurrentUser());
    }

    @CustomLog(desc = "Adição de anexo")
    @PatchMapping(value = "/anexosrp")
    public EntityRP addFilesRP(@RequestPart String id,
            @RequestPart @Nullable MultipartFile[] files) throws IOException {
        return rpService.addFiles(id, files);
    }

    @PatchMapping(value = "/editanexo/{id}")
    public EntityRPAnexos editAnexo(@PathVariable Integer id, MultipartFile file) throws IOException {
        return rpService.editAnexo(id, file);
    }

    @PatchMapping(value = "/anexos/order")
    public void updateAnexosOrder(@RequestBody List<Integer> ids) {
        for (int i = 0; i < ids.size(); i++) {
            final int pos = i;
            rpAnexosRepository.findById(ids.get(i)).ifPresent(a -> {
                a.setPosition(pos);
                rpAnexosRepository.save(a);
            });
        }
    }

    @CustomLog(desc = "Exclusão de anexo")
    @DeleteMapping(value = "/anexosrp/{id}")
    public void deleteFile(@PathVariable Integer id) {
        rpService.deleteFile(id);
    }

    @CustomLog(desc = "Aprovação de RP")
    @PatchMapping(value = "/administrativo/approve/{id}")
    public EntityRP approveRPAdministrativo(@PathVariable String id) {
        return rpApprovalService.approveAdministrativo(id, getCurrentUser());
    }

    @CustomLog(desc = "Aprovação de RP")
    @PatchMapping(value = "/compras/approve/{id}")
    public EntityRP approveRPCompras(@PathVariable String id) {
        return rpApprovalService.approveCompras(id, getCurrentUser());
    }

    @CustomLog(desc = "Pronto para aprovação")
    @PatchMapping(value = "/pronto/{id}")
    public EntityRP prontoRP(@PathVariable String id) {
        return rpApprovalService.pronto(id, getCurrentUser());
    }

    @CustomLog(desc = "Aprovação de RP")
    @PatchMapping(value = "/comprasmatriz/approve/{id}")
    public EntityRP approveRPMatrizCompras(@PathVariable String id) {
        return rpApprovalService.approveMatrizCompras(id, getCurrentUser());
    }

    @CustomLog(desc = "Aprovação do setor de Contratos")
    @PatchMapping(value = "/contratos/approve/{id}")
    public EntityRP approveRPContratos(@PathVariable String id) {
        return rpApprovalService.approveContratos(id, getCurrentUser());
    }

    @CustomLog(desc = "Aprovação do setor de Orçamento")
    @PatchMapping(value = "/orcamento/approve/{id}")
    public EntityRP approveRPOrcamento(@PathVariable String id,
            @RequestParam Integer rubrica, Integer classefinanceira) {
        return rpApprovalService.approveOrcamento(id, rubrica, classefinanceira, getCurrentUser());
    }

    @PatchMapping(value = "/orcamento/notified/{id}")
    public EntityRP orcamentoNotified(@PathVariable String id) {
        return rpApprovalService.orcamentoNotified(id);
    }

    @PatchMapping(value = "/rh/approve/{id}")
    public EntityRP aprovarRP(@PathVariable String id) {
        return rpApprovalService.approveRH(id, getCurrentUser());
    }

    @CustomLog(desc = "Alteração do orçamento da RP")
    @PatchMapping(value = "/orcamentochange/{id}")
    public EntityRP orcamentoChange(@RequestPart String orcamento, @PathVariable String id) {
        return rpApprovalService.orcamentoChange(id, orcamento);
    }

    @CustomLog(desc = "Carimbo de lançamento do Compras")
    @PatchMapping(value = "/compras/lancamento/{id}")
    public EntityRP lancamentoCompras(@PathVariable String id) {
        return rpApprovalService.lancamentoCompras(id);
    }

    @PatchMapping(value = "/contratos/classificacao/{id}")
    public EntityRP setClassificacaoContratos(@PathVariable String id, @RequestParam String value) {
        EntityRP rp = rpRepository.findByid(id);
        rp.setClassificacaoContratos(value);
        return rpRepository.save(rp);
    }

    @CustomLog(desc = "Devolução da RP")
    @PatchMapping(value = "/reject/matriz/{id}")
    public EntityRP rejectRPMatriz(@PathVariable String id, @RequestPart String reason,
            @Nullable @RequestPart String department) {
        return rpApprovalService.aplicarDevolucaoDepartamentoMatriz(id, reason, getCurrentUser());
    }

    @CustomLog(desc = "Devolução da RP")
    @PatchMapping(value = "/reject/projeto/{id}")
    public EntityRP rejectRPProjeto(@PathVariable String id, @RequestPart String reason,
            @Nullable @RequestPart String department) {
        return rpApprovalService.aplicarDevolucaoDepartamentoInicialProjeto(id, reason, getCurrentUser());
    }

    @CustomLog(desc = "Devolução da RP")
    @PatchMapping(value = "/reject/orcamento/{id}")
    public EntityRP rejectRPOrcamento(@PathVariable String id, @RequestPart String reason,
            @Nullable @RequestPart String department) {
        if ("CONTRATOS".equals(department)) {
            return rpApprovalService.devolverOrcamentoParaContratos(id, reason, getCurrentUser());
        } else {
            return rpApprovalService.aplicarDevolucaoDepartamentoMatriz(id, reason, getCurrentUser());
        }
    }

    @CustomLog(desc = "Devolução da RP")
    @PatchMapping(value = "/reject/financeiro/{id}")
    public EntityRP rejectRPFinanceiro(@PathVariable String id, @RequestPart String reason,
            @Nullable @RequestPart String department) {
        if (department.equals("ORCAMENTO")) {
            return rpApprovalService.devolverFinanceiroParaOrcamento(id, reason, getCurrentUser());
        } else {
            return rpApprovalService.aplicarDevolucaoDepartamentoMatriz(id, reason, getCurrentUser());
        }
    }

    @CustomLog(desc = "Atesto em anexo")
    @PatchMapping(value = "/atesto/{id}")
    public EntityRP atestoRP(@PathVariable String id) {
        return rpApprovalService.atesto(id);
    }

    @CustomLog(desc = "Recebimento no financeiro")
    @PatchMapping(value = "/financeirorps")
    public EntityRP setFinanceiroStatus(@RequestPart String id, @RequestPart String status,
            @RequestPart String user) {
        return rpApprovalService.setFinanceiroStatus(id, status, user);
    }

    private List<EntityRP> sortList(List<EntityRP> list, String sortColumn, Boolean order,
            SimpleDateFormat dateFormat) {
        switch (sortColumn) {
            case "count":
                list.sort((a, b) -> order
                        ? (int) (b.getCount() - a.getCount())
                        : (int) (a.getCount() - b.getCount()));
                break;
            case "notafiscal":
                list.sort((a, b) -> {
                    if (a.getNotafiscal() == null && b.getNotafiscal() == null)
                        return 0;
                    if (a.getNotafiscal() == null)
                        return 1;
                    if (b.getNotafiscal() == null)
                        return -1;
                    return order ? b.getNotafiscal().compareTo(a.getNotafiscal())
                            : a.getNotafiscal().compareTo(b.getNotafiscal());
                });
                break;
            case "dataemissao":
                list.sort((a, b) -> {
                    try {
                        return order
                                ? dateFormat.parse(b.getDataemissao()).compareTo(dateFormat.parse(a.getDataemissao()))
                                : dateFormat.parse(a.getDataemissao()).compareTo(dateFormat.parse(b.getDataemissao()));
                    } catch (ParseException e) {
                        log.warn("Erro ao parsear data", e);
                        return 0;
                    }
                });
                break;
            case "datapagamento":
                list.sort((a, b) -> {
                    try {
                        String da = a.getDatapagamento(), db = b.getDatapagamento();
                        if (da == null && db == null) return 0;
                        if (da == null) return 1;
                        if (db == null) return -1;
                        return order
                                ? dateFormat.parse(db).compareTo(dateFormat.parse(da))
                                : dateFormat.parse(da).compareTo(dateFormat.parse(db));
                    } catch (Exception e) {
                        log.warn("Erro ao ordenar por datapagamento", e);
                        return 0;
                    }
                });
                break;
            case "favorecido":
                list.sort((a, b) -> {
                    String fa = a.getFavorecido(), fb = b.getFavorecido();
                    if (fa == null && fb == null)
                        return 0;
                    if (fa == null)
                        return 1;
                    if (fb == null)
                        return -1;
                    return order ? fb.compareToIgnoreCase(fa) : fa.compareToIgnoreCase(fb);
                });
                break;
            case "projeto":
                list.sort((a, b) -> order
                        ? b.getProjeto().getName().compareToIgnoreCase(a.getProjeto().getName())
                        : a.getProjeto().getName().compareToIgnoreCase(b.getProjeto().getName()));
                break;
            case "centrodecustos":
                list.sort((a, b) -> order
                        ? b.getCentrodecustos().getName().compareToIgnoreCase(a.getCentrodecustos().getName())
                        : a.getCentrodecustos().getName().compareToIgnoreCase(b.getCentrodecustos().getName()));
                break;
            case "rubrica":
                list.sort((a, b) -> {
                    if (a.getRubrica() == null || b.getRubrica() == null)
                        return 0;
                    return order ? b.getRubrica().getName().compareToIgnoreCase(a.getRubrica().getName())
                            : a.getRubrica().getName().compareToIgnoreCase(b.getRubrica().getName());
                });
                break;
            case "classefinanceira":
                list.sort((a, b) -> {
                    if (a.getClassefinanceira() == null || b.getClassefinanceira() == null)
                        return 0;
                    return order
                            ? b.getClassefinanceira().getName().compareToIgnoreCase(a.getClassefinanceira().getName())
                            : a.getClassefinanceira().getName().compareToIgnoreCase(b.getClassefinanceira().getName());
                });
                break;
            case "total":
                list.sort((a, b) -> order
                        ? (int) (b.getTotal() - a.getTotal())
                        : (int) (a.getTotal() - b.getTotal()));
                break;
        }
        return list;
    }

    private List<EntityRP> sortFinanceiroList(List<EntityRP> list, String sortColumn, Boolean order,
            SimpleDateFormat dateFormat) {
        if ("dataemissaonf".equals(sortColumn)) {
            list.sort((a, b) -> {
                String ea = a.getEmissaoNF(), eb = b.getEmissaoNF();
                boolean eaVazio = ea == null || ea.isEmpty();
                boolean ebVazio = eb == null || eb.isEmpty();
                if (eaVazio && ebVazio)
                    return 0;
                if (eaVazio)
                    return 1;
                if (ebVazio)
                    return -1;
                try {
                    int result = dateFormat.parse(ea).compareTo(dateFormat.parse(eb));
                    return order ? -result : result;
                } catch (ParseException e) {
                    log.warn("Erro ao parsear data", e);
                    return 0;
                }
            });
            return list;
        }
        if ("dataaprovacao".equals(sortColumn)) {
            list.sort((a, b) -> {
                if (a.getDataaprovacao() == null || b.getDataaprovacao() == null)
                    return 0;
                try {
                    return order
                            ? dateFormat.parse(b.getDataaprovacao()).compareTo(dateFormat.parse(a.getDataaprovacao()))
                            : dateFormat.parse(a.getDataaprovacao()).compareTo(dateFormat.parse(b.getDataaprovacao()));
                } catch (ParseException e) {
                    log.warn("Erro ao parsear data", e);
                    return 0;
                }
            });
            return list;
        }
        if ("classificacao".equals(sortColumn)) {
            list.sort((a, b) -> {
                if (a.getClassificacao() == null || b.getClassificacao() == null)
                    return 0;
                return order ? b.getClassificacao().compareToIgnoreCase(a.getClassificacao())
                        : a.getClassificacao().compareToIgnoreCase(b.getClassificacao());
            });
            return list;
        }
        return sortList(list, sortColumn, order, dateFormat);
    }


}
