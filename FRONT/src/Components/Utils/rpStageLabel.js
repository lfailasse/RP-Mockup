export const getSetorAtual = (rp) => {
    if (rp.rejected) return 'Devolvida'
    if (rp.status) return 'Cancelada'
    if (rp.financeirostatus === 'Recebido') return 'Financeiro'

    const fromMatriz = rp.projetoEmitido === 'MATRIZ'
    const isAdmin = rp.department === 'ADMINISTRATIVO'
    const deptApproved = rp.aprovacaoCompras || rp.aprovacaoAdministrativo
    const gerenteApproved = fromMatriz ? deptApproved : rp.aprovacaoGerenciaMatriz

    if (rp.aprovacaoOrcamento) return 'Financeiro'

    if (isAdmin) {
        if (gerenteApproved && rp.aprovacaoContratos) return 'Orçamento'
        if (gerenteApproved) return 'Contratos'
    } else {
        if (gerenteApproved) return 'Orçamento'
    }

    if (rp.aprovacaomatriz || fromMatriz) return 'Matriz'
    if (rp.prontoParaAprovacaoProjeto && deptApproved) return 'Matriz'
    return 'Projeto'
}

export const getStageLabel = (rp) => {
    if (rp.rejected) return 'Devolvida'
    if (rp.status) return 'Cancelada'
    if (rp.financeirostatus === 'Recebido') return 'Recebida pelo financeiro'

    const fromMatriz = rp.projetoEmitido === 'MATRIZ'
    const isAdmin = rp.department === 'ADMINISTRATIVO'
    const deptApproved = rp.aprovacaoCompras || rp.aprovacaoAdministrativo
    const gerenteApproved = fromMatriz ? deptApproved : rp.aprovacaoGerenciaMatriz

    if (rp.aprovacaoOrcamento) return 'Aguardando financeiro'

    if (isAdmin) {
        if (gerenteApproved && rp.aprovacaoContratos) return 'Aguardando orçamento'
        if (gerenteApproved) return 'Aguardando contratos'
    } else {
        if (gerenteApproved) return 'Aguardando orçamento'
    }

    if (rp.aprovacaomatriz) return 'Aprovação gerente de matriz'

    if (fromMatriz) return 'Na matriz'

    if (rp.prontoParaAprovacaoProjeto && deptApproved) return 'Na matriz'
    if (rp.prontoParaAprovacaoProjeto) return 'Aprovação projeto'
    return 'Em projeto'
}
