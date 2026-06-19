package com.portfolio.projapi.Repositories;

import java.util.List;

import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import com.portfolio.projapi.Models.EntityRP;

public interface RPRepository extends JpaRepository<EntityRP, String> {

    public EntityRP findTopByOrderByCountDesc();

    public EntityRP findByid(String id);

    @Query(value = "select * from rp r where r.rp_id like %?1%", nativeQuery = true)
    public List<EntityRP> findByids(String id);

    @Query(value = "select * from rp r where (r.rp_favorecido like %?1%) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByfavorecido(String param);

    @Query(value = "select * from rp r where ((r.rp_notafiscal as varchar) like %?1%) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByNF(String param);

    @Query(value = "select * from rp r where r.rp_status <> true and (r.rp_favorecido like %?1%) and (r.rp_signature_2 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByfavorecidoPendente(String param);

    @Query(value = "select * from rp r where (r.rp_favorecido like %?1%) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByfavorecidoAprovada(String filterSearch);

    @Query(value = "select * from rp r where r.rp_status <> true and (r.rp_id like %?1%) and (r.rp_signature_2 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByIdPendente(String param);
    
    @Query(value = "select * from rp r where (r.rp_id like %?1%) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByIdAprovada(String param);

    @Query(value = "select * from rp r inner join projects on r.rp_project_id = projects.project_id where projects.project_name like %?1% order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByProject(String param);

    @Query(value = "select * from rp r inner join projects on r.rp_project_id = projects.project_id where projects.project_name like %?1% and r.rp_status <> true and (r.rp_signature_2 is null) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByProjectPendente(String param);

    @Query(value = "select * from rp r inner join projects on r.rp_project_id = projects.project_id where projects.project_name like %?1% and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByProjectAprovada(String param);

    @Query(value = "select * from rp r inner join rubricas on r.rp_rubrica_id = rubricas.rubrica_id where (rubricas.rubrica_nome like %?1% or rubricas.rubrica_code like %?1%) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByRubrica(String param);

    @Query(value = "select * from rp r inner join rubricas on r.rp_rubrica_id = rubricas.rubrica_id where (rubricas.rubrica_nome like %?1% or rubricas.rubrica_code like %?1%) and r.rp_status <> true and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByRubricaPendente(String param);

    @Query(value = "select * from rp r inner join rubricas on r.rp_rubrica_id = rubricas.rubrica_id where (rubricas.rubrica_nome like %?1% or rubricas.rubrica_code like %?1%) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByRubricaAprovada(String param);

    @Query(value = "select * from rp r inner join classesfinanceiras on r.rp_classefinanceira_id = classesfinanceiras.classefinanceira_id where (classesfinanceiras.classefinanceira_name like %?1% or classesfinanceiras.classefinanceira_code like %?1%) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClasseFinanceira(String param);

    @Query(value = "select * from rp r inner join classesfinanceiras on r.rp_classefinanceira_id = classesfinanceiras.classefinanceira_id where (classesfinanceiras.classefinanceira_name like %?1% or classesfinanceiras.classefinanceira_code like %?1%) and r.rp_status <> true and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClasseFinanceiraPendente(String param);

    @Query(value = "select * from rp r inner join classesfinanceiras on r.rp_classefinanceira_id = classesfinanceiras.classefinanceira_id where (classesfinanceiras.classefinanceira_name like %?1% or classesfinanceiras.classefinanceira_code like %?1%) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClasseFinanceiraAprovada(String param);

    @Query(value = "select * from rp r where UPPER(r.rp_classificacao) like %?1% order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClassificacao(String param);

    @Query(value = "select * from rp r where r.rp_status <> true and UPPER(r.rp_classificacao) like %?1% and (r.rp_signature_2 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClassificacaoPendente(String param);

    @Query(value = "select * from rp r where UPPER(r.rp_classificacao) like %?1% and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClassificacaoAprovada(String param);

    @Query(value = "select * from rp r where r.rp_centrodecustos like %?1% order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCC(String param);

    @Query(value = "select * from rp r where r.rp_status <> true and r.rp_centrodecustos like %?1% and (r.rp_signature_2 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCCPendente(String param);

    @Query(value = "select * from rp r where r.rp_centrodecustos like %?1% and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCCAprovada(String param);

    @Query(value = "select * from rp r where UPPER(r.rp_datacriacao) like UPPER(CONCAT('%', ?1, '%')) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCreator(String param);

    @Query(value = "select * from rp r where r.rp_status <> true and UPPER(r.rp_datacriacao) like UPPER(CONCAT('%', ?1, '%')) and (r.rp_signature_2 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCreatorPendente(String param);

    @Query(value = "select * from rp r where UPPER(r.rp_datacriacao) like UPPER(CONCAT('%', ?1, '%')) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCreatorAprovada(String param);

    @Query(value = "select * from rp r where r.rp_saved = true", nativeQuery = true)
    public List<EntityRP> findBySavedRPs();

    @Query(value = "select * from rp r where r.rp_status <> true and r.rp_aprovacao_rh <> true and r.rp_department like 'RH'", nativeQuery = true)
    public List<EntityRP> findByRHAprovacao();

    @Query(value = "select * from rp r where r.rp_department like 'RH'", nativeQuery = true)
    public List<EntityRP> findAllRH();

    @Query(value = "select * from rp r where (r.rp_favorecido like %?1%) and (r.rp_department like 'RH') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByfavorecidoRH(String param);

    @Query(value = "select * from rp r where (cast(r.rp_notafiscal as varchar) like %?1%) and (r.rp_department like 'RH') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByNFRH(String param);

    @Query(value = "select * from rp r where r.rp_status <> true and (r.rp_department like 'RH') and (r.rp_favorecido like %?1%) and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByfavorecidoPendenteRH(String param);

    @Query(value = "select * from rp r where (r.rp_favorecido like %?1%) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'RH') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByfavorecidoAprovadaRH(String filterSearch);
    
    @Query(value = "select * from rp r where r.rp_id like %?1% and r.rp_department like 'RH'", nativeQuery = true)
    public List<EntityRP> findByidsRH(String id);

    @Query(value = "select * from rp r where r.rp_status <> true and (r.rp_department like 'RH') and (r.rp_favorecido like %?1%) and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByIdPendenteRH(String param);

    @Query(value = "select * from rp r where (r.rp_id like %?1%) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'RH') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByIdAprovadaRH(String param);

    @Query(value = "select * from rp r inner join projects on r.rp_project_id = projects.project_id where projects.project_name like %?1% and r.rp_department like 'RH' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByProjectRH(String param);

    @Query(value = "select * from rp r inner join projects on r.rp_project_id = projects.project_id where projects.project_name like %?1% where r.rp_status <> true and (r.rp_department like 'RH') and (projects.project_name like %?1%) and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByProjectPendenteRH(String param);

    @Query(value = "select * from rp r inner join projects on r.rp_project_id = projects.project_id where projects.project_name like %?1% and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'RH') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByProjectAprovadaRH(String param);

    @Query(value = "select * from rp r inner join rubricas on r.rp_rubrica_id = rubricas.rubrica_id where (rubricas.rubrica_nome like %?1% or rubricas.rubrica_code like %?1%) and r.rp_department like 'RH' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByRubricaRH(String param);

    @Query(value = "select * from rp r inner join rubricas on r.rp_rubrica_id = rubricas.rubrica_id where (rubricas.rubrica_nome like %?1% or rubricas.rubrica_code like %?1%) and r.rp_status <> true and (r.rp_department like 'RH') and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByRubricaPendenteRH(String param);

    @Query(value = "select * from rp r inner join rubricas on r.rp_rubrica_id = rubricas.rubrica_id where (rubricas.rubrica_nome like %?1% or rubricas.rubrica_code like %?1%) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'RH') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByRubricaAprovadaRH(String param);

    @Query(value = "select * from rp r inner join classesfinanceiras on r.rp_classefinanceira_id = classesfinanceiras.classefinanceira_id where (classesfinanceiras.classefinanceira_name like %?1% or classesfinanceiras.classefinanceira_code like %?1%) and r.rp_department like 'RH' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClasseFinanceiraRH(String param);

    @Query(value = "select * from rp r inner join classesfinanceiras on r.rp_classefinanceira_id = classesfinanceiras.classefinanceira_id where (classesfinanceiras.classefinanceira_name like %?1% or classesfinanceiras.classefinanceira_code like %?1%) and r.rp_status <> true and (r.rp_department like 'RH') and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClasseFinanceiraPendenteRH(String param);

    @Query(value = "select * from rp r inner join classesfinanceiras on r.rp_classefinanceira_id = classesfinanceiras.classefinanceira_id where (classesfinanceiras.classefinanceira_name like %?1% or classesfinanceiras.classefinanceira_code like %?1%) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'RH') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClasseFinanceiraAprovadaRH(String param);

    @Query(value = "select * from rp r where UPPER(r.rp_classificacao) like %?1% and r.rp_department like 'RH' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClassificacaoRH(String param);

    @Query(value = "select * from rp r where r.rp_status <> true and (r.rp_department like 'RH') and (r.rp_favorecido like %?1%) and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClassificacaoPendenteRH(String param);

    @Query(value = "select * from rp r where UPPER(r.rp_classificacao) like %?1% and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'RH') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClassificacaoAprovadaRH(String param);

    @Query(value = "select * from rp r where r.rp_centrodecustos like %?1% and r.rp_department like 'RH' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCCRH(String param);

    @Query(value = "select * from rp r where r.rp_status <> true and (r.rp_department like 'RH') and (r.rp_favorecido like %?1%) and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCCPendenteRH(String param);

    @Query(value = "select * from rp r where r.rp_centrodecustos like %?1% and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'RH') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCCAprovadaRH(String param);

    @Query(value = "select * from rp r where UPPER(r.rp_datacriacao) like UPPER(CONCAT('%', ?1, '%')) and r.rp_department like 'RH' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCreatorRH(String param);

    @Query(value = "select * from rp r where r.rp_status <> true and (r.rp_department like 'RH') and (r.rp_favorecido like %?1%) and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCreatorPendenteRH(String param);

    @Query(value = "select * from rp r where UPPER(r.rp_datacriacao) like UPPER(CONCAT('%', ?1, '%')) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'RH') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCreatorAprovadaRH(String param);

    @Query(value = "SELECT * FROM rp r WHERE COALESCE(r.rp_status, false) <> true AND (COALESCE(r.rp_aprovacao_administrativo, false) <> true OR COALESCE(r.rp_aprovacaogerencia_matriz, false) <> true) AND UPPER(r.rp_department) = 'ADMINISTRATIVO'", nativeQuery = true)
    public List<EntityRP> findByAdministrativoAprovacao();

    @Query(value = "SELECT * FROM rp r WHERE (COALESCE(r.rp_status, false) <> true OR COALESCE(r.rp_rejected, false) = true) AND COALESCE(r.rp_aprovacao_administrativo, false) <> true AND UPPER(r.rp_department) = 'ADMINISTRATIVO' AND UPPER(r.rp_projeto_emitido) <> 'MATRIZ' ORDER BY r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByAdministrativoProjeto();

    @Query(value = "select * from rp r where r.rp_department like 'ADMINISTRATIVO'", nativeQuery = true)
    public List<EntityRP> findAllAdministrativo();

    @Query(value = "select * from rp r where (r.rp_favorecido like %?1%) and (r.rp_department like 'ADMINISTRATIVO') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByfavorecidoAdministrativo(String param);

    @Query(value = "select * from rp r where (cast(r.rp_notafiscal as varchar) like %?1%) and (r.rp_department like 'ADMINISTRATIVO') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByNFAdministrativo(String param);

    @Query(value = "select * from rp r where (r.rp_status <> true) and (r.rp_department like 'ADMINISTRATIVO') and (r.rp_favorecido like %?1%) and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByfavorecidoPendenteAdministrativo(String param);

    @Query(value = "select * from rp r where (r.rp_favorecido like %?1%) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'ADMINISTRATIVO') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByfavorecidoAprovadaAdministrativo(String filterSearch);
    
    @Query(value = "select * from rp r where r.rp_id like %?1% and r.rp_department like 'ADMINISTRATIVO'", nativeQuery = true)
    public List<EntityRP> findByidsAdministrativo(String id);

    @Query(value = "select * from rp r where r.rp_status <> true and (r.rp_department like 'ADMINISTRATIVO') and (r.rp_favorecido like %?1%) and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByIdPendenteAdministrativo(String param);

    @Query(value = "select * from rp r where (r.rp_id like %?1%) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'ADMINISTRATIVO') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByIdAprovadaAdministrativo(String param);

    @Query(value = "select * from rp r inner join projects on r.rp_project_id = projects.project_id where projects.project_name like %?1% and r.rp_department like 'ADMINISTRATIVO' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByProjectAdministrativo(String param);

    @Query(value = "select * from rp r inner join projects on r.rp_project_id = projects.project_id where r.rp_status <> true and (r.rp_department like 'ADMINISTRATIVO') and (projects.project_name like %?1%) and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByProjectPendenteAdministrativo(String param);

    @Query(value = "select * from rp r inner join projects on r.rp_project_id = projects.project_id where projects.project_name like %?1% and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'ADMINISTRATIVO') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByProjectAprovadaAdministrativo(String param);

    @Query(value = "select * from rp r inner join rubricas on r.rp_rubrica_id = rubricas.rubrica_id where (rubricas.rubrica_nome like %?1% or rubricas.rubrica_code like %?1%) and r.rp_department like 'ADMINISTRATIVO' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByRubricaAdministrativo(String param);

    @Query(value = "select * from rp r inner join rubricas on r.rp_rubrica_id = rubricas.rubrica_id where (rubricas.rubrica_nome like %?1% or rubricas.rubrica_code like %?1%) and r.rp_status <> true and (r.rp_department like 'ADMINISTRATIVO') and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByRubricaPendenteAdministrativo(String param);

    @Query(value = "select * from rp r inner join rubricas on r.rp_rubrica_id = rubricas.rubrica_id where (rubricas.rubrica_nome like %?1% or rubricas.rubrica_code like %?1%) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'ADMINISTRATIVO') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByRubricaAprovadaAdministrativo(String param);

    @Query(value = "select * from rp r inner join classesfinanceiras on r.rp_classefinanceira_id = classesfinanceiras.classefinanceira_id where (classesfinanceiras.classefinanceira_name like %?1% or classesfinanceiras.classefinanceira_code like %?1%) and r.rp_department like 'ADMINISTRATIVO' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClasseFinanceiraAdministrativo(String param);

    @Query(value = "select * from rp r inner join classesfinanceiras on r.rp_classefinanceira_id = classesfinanceiras.classefinanceira_id where (classesfinanceiras.classefinanceira_name like %?1% or classesfinanceiras.classefinanceira_code like %?1%) and r.rp_status <> true and (r.rp_department like 'ADMINISTRATIVO') and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClasseFinanceiraPendenteAdministrativo(String param);

    @Query(value = "select * from rp r inner join classesfinanceiras on r.rp_classefinanceira_id = classesfinanceiras.classefinanceira_id where (classesfinanceiras.classefinanceira_name like %?1% or classesfinanceiras.classefinanceira_code like %?1%) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'ADMINISTRATIVO') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClasseFinanceiraAprovadaAdministrativo(String param);

    @Query(value = "select * from rp r where UPPER(r.rp_classificacao) like %?1% and r.rp_department like 'ADMINISTRATIVO' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClassificacaoAdministrativo(String param);

    @Query(value = "select * from rp r where r.rp_status <> true and (r.rp_department like 'ADMINISTRATIVO') and (r.rp_favorecido like %?1%) and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClassificacaoPendenteAdministrativo(String param);

    @Query(value = "select * from rp r where UPPER(r.rp_classificacao) like %?1% and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'ADMINISTRATIVO') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClassificacaoAprovadaAdministrativo(String param);

    @Query(value = "select * from rp r where r.rp_centrodecustos like %?1% and r.rp_department like 'ADMINISTRATIVO' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCCAdministrativo(String param);

    @Query(value = "select * from rp r where r.rp_status <> true and (r.rp_department like 'ADMINISTRATIVO') and (r.rp_favorecido like %?1%) and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCCPendenteAdministrativo(String param);

    @Query(value = "select * from rp r where r.rp_centrodecustos like %?1% and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'ADMINISTRATIVO') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCCAprovadaAdministrativo(String param);

    @Query(value = "select * from rp r where UPPER(r.rp_datacriacao) like UPPER(CONCAT('%', ?1, '%')) and r.rp_department like 'ADMINISTRATIVO' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCreatorAdministrativo(String param);

    @Query(value = "select * from rp r where r.rp_status <> true and (r.rp_department like 'ADMINISTRATIVO') and (r.rp_favorecido like %?1%) and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCreatorPendenteAdministrativo(String param);

    @Query(value = "select * from rp r where UPPER(r.rp_datacriacao) like UPPER(CONCAT('%', ?1, '%')) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'ADMINISTRATIVO') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCreatorAprovadaAdministrativo(String param);

    @Query(value = "SELECT * FROM rp r WHERE COALESCE(r.rp_status, false) <> true AND (COALESCE(r.rp_aprovacao_compras, false) <> true OR COALESCE(r.rp_aprovacaogerencia_matriz, false) <> true) AND UPPER(r.rp_department) = 'COMPRAS'", nativeQuery = true)
    public List<EntityRP> findByComprasAprovacao();

    @Query(value = "SELECT * FROM rp r WHERE (COALESCE(r.rp_status, false) <> true OR COALESCE(r.rp_rejected, false) = true) AND COALESCE(r.rp_aprovacao_compras, false) <> true AND UPPER(r.rp_department) = 'COMPRAS' AND UPPER(r.rp_projeto_emitido) <> 'MATRIZ' ORDER BY r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByComprasProjeto();

    @Query(value = "select * from rp r where r.rp_department like 'COMPRAS'", nativeQuery = true)
    public List<EntityRP> findAllCompras();

    @Query(value = "select * from rp r where (r.rp_favorecido like %?1%) and (r.rp_department like 'COMPRAS') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByfavorecidoCompras(String param);

    @Query(value = "select * from rp r where (cast(r.rp_notafiscal as varchar) like %?1%) and (r.rp_department like 'COMPRAS') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByNFCompras(String param);

    @Query(value = "select * from rp r where r.rp_status <> true and (r.rp_department like 'COMPRAS') and (r.rp_favorecido like %?1%) and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByfavorecidoPendenteCompras(String param);

    @Query(value = "select * from rp r where (r.rp_favorecido like %?1%) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'COMPRAS') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByfavorecidoAprovadaCompras(String filterSearch);
    
    @Query(value = "select * from rp r where r.rp_id like %?1% and r.rp_department like 'COMPRAS'", nativeQuery = true)
    public List<EntityRP> findByidsCompras(String id);

    @Query(value = "select * from rp r where r.rp_status <> true and (r.rp_department like 'COMPRAS') and (r.rp_favorecido like %?1%) and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByIdPendenteCompras(String param);

    @Query(value = "select * from rp r where (r.rp_id like %?1%) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'COMPRAS') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByIdAprovadaCompras(String param);

    @Query(value = "select * from rp r inner join projects on r.rp_project_id = projects.project_id where projects.project_name like %?1% and r.rp_department like 'COMPRAS' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByProjectCompras(String param);

    @Query(value = "select * from rp r inner join projects on r.rp_project_id = projects.project_id where r.rp_status <> true and (r.rp_department like 'COMPRAS') and (projects.project_name like %?1%) and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByProjectPendenteCompras(String param);

    @Query(value = "select * from rp r inner join projects on r.rp_project_id = projects.project_id where projects.project_name like %?1% and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'COMPRAS') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByProjectAprovadaCompras(String param);

    @Query(value = "select * from rp r inner join rubricas on r.rp_rubrica_id = rubricas.rubrica_id where (rubricas.rubrica_nome like %?1% or rubricas.rubrica_code like %?1%) and r.rp_department like 'COMPRAS' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByRubricaCompras(String param);

    @Query(value = "select * from rp r inner join rubricas on r.rp_rubrica_id = rubricas.rubrica_id where (rubricas.rubrica_nome like %?1% or rubricas.rubrica_code like %?1%) and r.rp_status <> true and (r.rp_department like 'COMPRAS') and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByRubricaPendenteCompras(String param);

    @Query(value = "select * from rp r inner join rubricas on r.rp_rubrica_id = rubricas.rubrica_id where (rubricas.rubrica_nome like %?1% or rubricas.rubrica_code like %?1%) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'COMPRAS') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByRubricaAprovadaCompras(String param);

    @Query(value = "select * from rp r inner join classesfinanceiras on r.rp_classefinanceira_id = classesfinanceiras.classefinanceira_id where (classesfinanceiras.classefinanceira_name like %?1% or classesfinanceiras.classefinanceira_code like %?1%) and r.rp_department like 'COMPRAS' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClasseFinanceiraCompras(String param);

    @Query(value = "select * from rp r inner join classesfinanceiras on r.rp_classefinanceira_id = classesfinanceiras.classefinanceira_id where (classesfinanceiras.classefinanceira_name like %?1% or classesfinanceiras.classefinanceira_code like %?1%) and r.rp_status <> true and (r.rp_department like 'COMPRAS') and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClasseFinanceiraPendenteCompras(String param);

    @Query(value = "select * from rp r inner join classesfinanceiras on r.rp_classefinanceira_id = classesfinanceiras.classefinanceira_id where (classesfinanceiras.classefinanceira_name like %?1% or classesfinanceiras.classefinanceira_code like %?1%) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'COMPRAS') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClasseFinanceiraAprovadaCompras(String param);

    @Query(value = "select * from rp r where UPPER(r.rp_classificacao) like %?1% and r.rp_department like 'COMPRAS' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClassificacaoCompras(String param);

    @Query(value = "select * from rp r where r.rp_status <> true and (r.rp_department like 'COMPRAS') and (r.rp_favorecido like %?1%) and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClassificacaoPendenteCompras(String param);

    @Query(value = "select * from rp r where UPPER(r.rp_classificacao) like %?1% and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'COMPRAS') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByClassificacaoAprovadaCompras(String param);

    @Query(value = "select * from rp r where r.rp_centrodecustos like %?1% and r.rp_department like 'COMPRAS' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCCCompras(String param);

    @Query(value = "select * from rp r where r.rp_status <> true and (r.rp_department like 'COMPRAS') and (r.rp_favorecido like %?1%) and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCCPendenteCompras(String param);

    @Query(value = "select * from rp r where r.rp_centrodecustos like %?1% and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'COMPRAS') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCCAprovadaCompras(String param);

    @Query(value = "select * from rp r where UPPER(r.rp_datacriacao) like UPPER(CONCAT('%', ?1, '%')) and r.rp_department like 'COMPRAS' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCreatorCompras(String param);

    @Query(value = "select * from rp r where r.rp_status <> true and (r.rp_department like 'COMPRAS') and (r.rp_favorecido like %?1%) and (r.rp_signature_1 is null) and (r.rp_status = false) order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCreatorPendenteCompras(String param);

    @Query(value = "select * from rp r where UPPER(r.rp_datacriacao) like UPPER(CONCAT('%', ?1, '%')) and (r.rp_signature_1 is not null) and (r.rp_signature_2 is not null) and (r.rp_status = false) and (r.rp_department like 'COMPRAS') order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByCreatorAprovadaCompras(String param);

    @Query(value = "select * from rp r where r.rp_status <> true and (r.rp_aprovacao_contratos is null or r.rp_aprovacao_contratos is false) and ((r.rp_projeto_emitido <> 'MATRIZ' and r.rp_aprovacaogerencia_matriz = true and r.rp_aprovacao_matriz) or (r.rp_projeto_emitido = 'MATRIZ' and r.rp_aprovacao_administrativo = true)) and rp_department like '%ADMINISTRATIVO%' order by rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByContratosAprovacao();

    @Query(value = "select * from rp r where r.rp_interacao_contratos = true or r.rp_aprovacao_contratos = true order by rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByContratosRastreio();

    @Query(value = "select * from rp r where (r.rp_aprovacao_compras = true or r.rp_aprovacao_administrativo = true or r.rp_aprovacao_rh = true) and r.rp_aprovacao_orcamento <> true and (r.rp_aprovacao_contratos = true or r.rp_department <> 'ADMINISTRATIVO') and ((r.rp_projeto_emitido <> 'MATRIZ') and (r.rp_aprovacaogerencia_matriz = true) or (r.rp_projeto_emitido = 'MATRIZ')) order by rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByOrcamentoAprovacao();
    
    @Query(value = "select * from rp r where r.rp_id like %?1% and r.rp_signature_1 is not null and r.rp_signature_2 is not null and r.rp_financeirostatus like 'Em aberto' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByIdFinanceiro(String param);

    @Query(value = "select * from rp r where r.rp_id like %?1% and r.rp_signature_1 is not null and r.rp_signature_2 is not null and r.rp_financeirostatus like 'Recebido' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByIdFinanceiroRecebido(String param);

    @Query(value = "select * from rp r where r.rp_signature_1 is not null and r.rp_signature_2 is not null and r.rp_financeirostatus like %?1% group by r.rp_id order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findAllFinanceiroRPs(String filter);

    @Query(value = "select * from rp r where r.rp_signature_1 is not null and r.rp_signature_2 is not null and r.rp_financeirostatus like 'Recebido' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByFinanceiroRPsPagas();

    @Query(value = "select * from rp r where r.rp_signature_1 is not null and r.rp_signature_2 is not null and r.rp_favorecido like %?1% and r.rp_financeirostatus like 'Recebido' order by r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByfavorecidoRecebido(String fav);

    @Query(value = "select * from rp r where r.rp_signature_1 is not null and r.rp_signature_2 is not null and r.rp_favorecido like %?1% and r.rp_financeirostatus like 'Em aberto' order by  r.rp_count DESC", nativeQuery = true)
    public List<EntityRP> findByfavorecidoFinanceiro(String fav);

}