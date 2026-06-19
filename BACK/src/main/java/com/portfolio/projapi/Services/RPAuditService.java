package com.portfolio.projapi.Services;

import java.lang.reflect.Field;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.Objects;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;

import com.portfolio.projapi.Models.EntityRP;
import com.portfolio.projapi.Models.EntityRPItems;

@Service
public class RPAuditService {

    private static final Logger log = LoggerFactory.getLogger(RPAuditService.class);

    private static final java.util.Set<String> CAMPOS_IGNORADOS = java.util.Set.of(
            "rpitems", "rpanexos", "rpfanexos", "projeto", "rubrica",
            "classefinanceira", "centrodecustos", "rateioCentrosDeCusto", "count");

    public EntityRP copiarRP(EntityRP rp) {
        EntityRP copia = new EntityRP();
        for (Field field : EntityRP.class.getDeclaredFields()) {
            field.setAccessible(true);
            try {
                field.set(copia, field.get(rp));
            } catch (IllegalAccessException e) {
                log.error("Não foi possível copiar campo: {}", field.getName(), e);
            }
        }
        return copia;
    }

    public EntityRPItems copiarItem(EntityRPItems item) {
        EntityRPItems copia = new EntityRPItems();
        copia.setId(item.getId());
        copia.setName(item.getName());
        copia.setValor(item.getValor());
        return copia;
    }

    public List<String> rastrearAlteracoes(
            EntityRP rpAntiga, EntityRP rpNova,
            Map<Integer, EntityRPItems> itensAntigosPorId) {

        List<String> alteracoes = new ArrayList<>();
        compararCamposRP(alteracoes, rpAntiga, rpNova);
        compararRelacionamentos(alteracoes, rpAntiga, rpNova);
        compararItens(alteracoes, itensAntigosPorId, rpNova.getRpitems());
        return alteracoes;
    }

    private void compararCamposRP(List<String> alteracoes, EntityRP antigo, EntityRP novo) {
        for (Field field : EntityRP.class.getDeclaredFields()) {
            field.setAccessible(true);
            if (CAMPOS_IGNORADOS.contains(field.getName())) continue;
            try {
                adicionarAlteracao(alteracoes, field.getName(), field.get(antigo), field.get(novo));
            } catch (IllegalAccessException e) {
                log.error("Não foi possível comparar campo: {}", field.getName(), e);
            }
        }
    }

    private void compararRelacionamentos(List<String> alteracoes, EntityRP antigo, EntityRP novo) {
        adicionarAlteracao(alteracoes, "projeto",
                antigo.getProjeto() != null ? antigo.getProjeto().getName() : null,
                novo.getProjeto() != null ? novo.getProjeto().getName() : null);
        adicionarAlteracao(alteracoes, "rubrica",
                antigo.getRubrica() != null ? antigo.getRubrica().getName() : null,
                novo.getRubrica() != null ? novo.getRubrica().getName() : null);
        adicionarAlteracao(alteracoes, "classefinanceira",
                antigo.getClassefinanceira() != null ? antigo.getClassefinanceira().getName() : null,
                novo.getClassefinanceira() != null ? novo.getClassefinanceira().getName() : null);
        adicionarAlteracao(alteracoes, "centrodecustos",
                antigo.getCentrodecustos() != null ? antigo.getCentrodecustos().getName() : null,
                novo.getCentrodecustos() != null ? novo.getCentrodecustos().getName() : null);
        String rateioAntigo = antigo.getRateioCentrosDeCusto() == null || antigo.getRateioCentrosDeCusto().isEmpty()
                ? null : antigo.getRateioCentrosDeCusto().size() + " centro(s)";
        String rateioNovo = novo.getRateioCentrosDeCusto() == null || novo.getRateioCentrosDeCusto().isEmpty()
                ? null : novo.getRateioCentrosDeCusto().size() + " centro(s)";
        adicionarAlteracao(alteracoes, "rateio", rateioAntigo, rateioNovo);
    }

    private void compararItens(
            List<String> alteracoes,
            Map<Integer, EntityRPItems> itensAntigosPorId,
            List<EntityRPItems> itensNovos) {

        Map<Integer, EntityRPItems> itensNovosPorId = itensNovos.stream()
                .filter(item -> item.getId() != null)
                .collect(java.util.stream.Collectors.toMap(EntityRPItems::getId, item -> item));

        for (Map.Entry<Integer, EntityRPItems> entry : itensAntigosPorId.entrySet()) {
            EntityRPItems itemAntigo = entry.getValue();
            EntityRPItems itemNovo = itensNovosPorId.get(entry.getKey());

            if (itemNovo == null) {
                alteracoes.add("item removido: " + formatarItem(itemAntigo));
                continue;
            }
            if (!Objects.equals(itemAntigo.getName(), itemNovo.getName())) {
                alteracoes.add("item " + entry.getKey() + " nome: "
                        + formatarValor(itemAntigo.getName()) + " -> " + formatarValor(itemNovo.getName()));
            }
            if (!Objects.equals(itemAntigo.getValor(), itemNovo.getValor())) {
                alteracoes.add("item " + formatarValor(itemNovo.getName()) + " valor: "
                        + formatarValor(itemAntigo.getValor()) + " -> " + formatarValor(itemNovo.getValor()));
            }
        }

        for (EntityRPItems itemNovo : itensNovos) {
            if (itemNovo.getId() != null && !itensAntigosPorId.containsKey(itemNovo.getId())) {
                alteracoes.add("item adicionado: " + formatarItem(itemNovo));
            }
        }
    }

    private void adicionarAlteracao(List<String> alteracoes, String campo, Object valorAntigo, Object valorNovo) {
        if (!Objects.equals(valorAntigo, valorNovo)) {
            alteracoes.add(campo + ": " + formatarValor(valorAntigo) + " -> " + formatarValor(valorNovo));
        }
    }

    private String formatarValor(Object valor) {
        if (valor == null) return "vazio";
        if (valor instanceof String s && s.isBlank()) return "vazio";
        return valor.toString();
    }

    private String formatarItem(EntityRPItems item) {
        if (item == null) return "vazio";
        return formatarValor(item.getName()) + " - " + formatarValor(item.getValor());
    }
}
