import './ComprasRP.css'
import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../../Components/Contexts/AuthContext'
import axiosInstance from '../../../Components/Axios/axios'
import axios from 'axios'
import { PDFViewer } from '@react-pdf/renderer'
import Head from '../../../Components/Head'
import RPpdf from '../../Controle de RPs/RPpdf'
import PDFDownload from '../../Controle de RPs/PDFDownload'
import PDFView from '../../Controle de RPs/PDFview'
import { RPEditModal } from '../../../Components/RPEditModal'
import { useControlePage } from '../../../Components/Hooks/useControlePage'
import { getStageLabel } from '../../../Components/Utils/rpStageLabel'
import Select from 'react-select'
import { AiOutlineSearch, AiFillPlusSquare, AiFillMinusSquare } from 'react-icons/ai'
import { FaPencilAlt } from 'react-icons/fa'
import { IoIosEye, IoIosEyeOff, IoIosReturnLeft, IoIosArrowBack, IoIosArrowForward, IoIosInformationCircleOutline, IoIosSave, IoMdArrowDropdown, IoMdArrowDropup, IoMdArrowBack, IoMdRefresh } from 'react-icons/io'
import { MdBlock, MdCircleNotifications } from 'react-icons/md'
import { SortableAnexos } from '../../../Components/SortableAnexos'
import { GiConfirmed } from 'react-icons/gi'
import { Link } from 'react-router-dom'
import { Tooltip } from '@mui/material'
import ReactPaginate from 'react-paginate'
import { FourSquare } from 'react-loading-indicators'
import { sameProjectGroup } from '../../../Utils/projectGroups'

const statusColor = (rp, isMatriz) =>
    rp.rejected && (isMatriz && rp.aprovacaomatriz || !isMatriz && rp.prontoParaAprovacaoProjeto) ? '#00FF00'
    : rp.status && rp.rejected ? 'orange'
    : rp.status ? '#F40B0B'
    : isMatriz && rp.aprovacaomatriz || !isMatriz && rp.prontoParaAprovacaoProjeto ? '#00FF00'
    : 'yellow'

export const ComprasRP = () => {
    const { headers, userData, isMatriz, matrizSubProject } = useContext(AuthContext)

    const [orçamentos, setOrçamentos] = useState([])
    const [orcamento, setOrcamento] = useState()

    useEffect(() => {
        if (process.env.REACT_APP_ORCAMENTOS_URL) {
            axios.get(process.env.REACT_APP_ORCAMENTOS_URL, {
                headers: {"Authorization": `Bearer ${process.env.REACT_APP_ORCAMENTOS_TOKEN}`}
            }).then(r => setOrçamentos(r.data))
        }
    }, [])

    const customOption = {
        option: (provided, state) => {
            if (state.isFocused && state.data.saldo <= 0) return { ...provided, backgroundColor: 'red', color: 'black' }
            if (state.data.saldo <= 0) return { ...provided, backgroundColor: '#FF7F7F', color: 'black' }
            return provided
        }
    }

    const {
        RPs, NPages, CPage, setCPage,
        Search, setSearch, Filtered, setFiltered, setFiltertype,
        Period, Column, Order, CFilter,
        view, Loading, loadingAnexos,
        RPView, setRPView, PDFAnexos, PDFViewAnexos, LoadingAnimation,
        RPID, setRPID, pdfViewRef,
        signature1, signature2, signatureContratos,
        Details, RPHistory,
        editRP, editFavorecido, LoadingDoc, currentFP,
        currentProject, currentRubrica, currentCenc, currentClasseFinanceira,
        selectedRubrica, selectedCFinanceira, SelectedCenC,
        rateioEditCC, setRateioEditCC,
        Favorecidos, Projetos,
        cancel, setcancel,
        notifModal, setNotifModal, notifIcon,
        trigger,
        searchrpwfilter, pages, viewpdf,
        getSignature1, getSignature2, getSignatureContratos,
        sortColumn, setperiod, setInformedDate, setFilterandSearch,
        base64ToArrayBuffer,
        cancelRP, saveModel,
        addFiles, deleteAnexo,
        prontoAprovacao, devolverRP,
        openDevolucaoDialog, closeDevolucaoDialog,
        showDetails, handleClickDialog,
        rpEditOpen, editDataRP, onFavorecidoChange,
        editRPProject, editRPCentrodeCustos, editRPRubrica, editRPClasseFinanceira,
        editDataRPItems, sendEditRP,
        setCurrentFP, setEditFavorecido,
        searchDocument, addItems, delItems,
    } = useControlePage('COMPRAS', 'compras')

    const [activeTab, setActiveTab] = useState('controle')
    const [ProjetoSearch, setProjetoSearch] = useState('')
    const [ProjetoFiltertype, setProjetoFiltertype] = useState('Favorecido')
    const [ProjetoRPs, setProjetoRPs] = useState({ content: [], totalPages: 0 })
    const [ProjetoLoading, setProjetoLoading] = useState(false)
    const [projetoCPage, setProjetoCPage] = useState(0)
    const [projetoQuery, setProjetoQuery] = useState({ type: 'Favorecido', search: '' })
    const [projetoTrigger, setProjetoTrigger] = useState(false)
    const [projetoInitialized, setProjetoInitialized] = useState(false)
    const [projetoView, setProjetoView] = useState([])

    useEffect(() => {
        if (!projetoInitialized) return
        setProjetoLoading(true)
        axiosInstance.get(`/rp/compras/projeto?page=${projetoCPage}&filterType=${projetoQuery.type}&filterSearch=${projetoQuery.search}`, { headers })
            .then(r => { setProjetoRPs(r.data); setProjetoView(new Array(r.data.content.length).fill(false)) })
            .catch(() => setProjetoRPs({ content: [], totalPages: 0 }))
            .finally(() => setProjetoLoading(false))
    }, [projetoInitialized, projetoCPage, projetoQuery, projetoTrigger])

    function toggleProjetoView(index) {
        setProjetoView(prev => prev.map((v, i) => i === index ? !v : false))
    }

    function handleProjetoSearch(e) {
        e.preventDefault()
        setProjetoCPage(0)
        setProjetoQuery({ type: ProjetoFiltertype, search: ProjetoSearch.toUpperCase() })
    }

    async function lancamentoCompras(id) {
        if (window.confirm(`Deseja inserir o carimbo do compras nesta RP? (${id})`)) {
            await axiosInstance.patch(`/rp/compras/lancamento/${id}`, {}, { headers })
            window.alert(`RP ${id} indicada como lançada`)
            searchrpwfilter()
        } else {
            window.alert('Cancelado')
        }
    }

    async function sendOrcamento(e, id) {
        e.preventDefault()
        const fd = new FormData()
        fd.append('orcamento', orcamento)
        await axiosInstance.patch(`/rp/orcamentochange/${id}`, fd, { headers })
        searchrpwfilter()
    }

    return (
        <div style={{ pointerEvents: LoadingAnimation ? 'none' : 'auto' }}>
            <div style={{ pointerEvents: PDFViewAnexos ? 'none' : 'auto' }} className={LoadingAnimation || PDFViewAnexos ? 'main_div_rp_loading' : 'main_div_rp'}>

                {notifIcon && (
                    <div className='notif_wrapper'>
                        <button className='notif_btn' onClick={() => setNotifModal(n => !n)}>
                            <MdCircleNotifications className='notifIcon' />
                            {notifIcon.length > 0 && <span className='notif_badge'>{notifIcon.length}</span>}
                        </button>
                        {notifModal && (
                            <>
                                <div className='notif_overlay' onClick={() => setNotifModal(false)} />
                                <div className='notif_panel'>
                                    <div className='notif_panel_header'>RPs devolvidas para revisão</div>
                                    {notifIcon.map((rp, i) => (
                                        (isMatriz && !matrizSubProject && rp.projetoEmitido !== 'MATRIZ' && rp.aprovacaoCompras) ||
                                        (isMatriz && !matrizSubProject && rp.projetoEmitido === 'MATRIZ') ||
                                        (isMatriz && matrizSubProject && (sameProjectGroup(rp.projetoEmitido, matrizSubProject) || (rp.projetoEmitido === 'MATRIZ' && sameProjectGroup(rp.projeto?.name, matrizSubProject))) && rp.aprovacaoCompras) ||
                                        (!isMatriz && sameProjectGroup(rp.projetoEmitido, userData.project) && !rp.aprovacaoCompras)
                                            ? <div key={i} className='notif_item'>
                                                <span className='notif_item_id'>{rp.id}</span>
                                                <span className='notif_item_reason'>{rp.rejectedreason?.split(':').slice(1).join(':').trim()}</span>
                                                <span className='notif_item_proj'>{rp.projeto.name}</span>
                                              </div>
                                            : null
                                    ))}
                                </div>
                            </>
                        )}
                    </div>
                )}

                <Head title='Controle de RPs - Compras' />

                <div className='rp_ctrl_tabs'>
                    <button className={`rp_ctrl_tab${activeTab === 'controle' ? ' active' : ''}`} onClick={() => setActiveTab('controle')}>Compras</button>
                    {isMatriz && <button className={`rp_ctrl_tab${activeTab === 'projeto' ? ' active' : ''}`} onClick={() => { setActiveTab('projeto'); setProjetoInitialized(true) }}>Em Projeto</button>}
                    {isMatriz && activeTab === 'projeto' && <button className='rp_ctrl_tab_refresh' onClick={() => setProjetoTrigger(t => !t)}><IoMdRefresh size={15} /></button>}
                </div>

                {activeTab === 'controle' && (<>
                <div className='main_filter_div'>
                    <div className='main_filter_div_search_div'>
                        <label className='label_white'>Pesquisar por filtro</label>
                    </div>
                    <div className='main_filter_div_form'>
                        <form className='main_filter_div_form_inner' onSubmit={(e) => { e.preventDefault(); searchrpwfilter() }}>
                            <div>
                                <select className='RP_selection_filter' onChange={(e) => setFiltertype(e.target.value)}>
                                    <option>Favorecido</option>
                                    <option>Nota fiscal</option>
                                    <option>Numero da RP</option>
                                    <option>Centro de custos</option>
                                    <option>Projeto</option>
                                    <option>Rubrica</option>
                                    <option>Classe Financeira</option>
                                    <option>Feito por</option>
                                </select>
                            </div>
                            <input id='searchinput' type='text' className='search_input' onChange={(e) => { setSearch(e.target.value); setFiltered(false) }} />
                            <button onClick={() => setCPage(0)} type='submit' className='search_button'>
                                <AiOutlineSearch />
                            </button>
                        </form>
                        <div className='div_periodo'>
                            <select className='RP_date_filter' onChange={(e) => setperiod(e.target.value)}>
                                <option>Todo o período</option>
                                <option>Últimos 7 dias</option>
                                <option>Últimos 15 dias</option>
                                <option>Últimos 30 dias</option>
                                <option>Período informado</option>
                            </select>
                            <Tooltip placement='right' title='A data do período corresponde a data de emissão da RP' enterDelay={50} leaveDelay={50}>
                                <div className='rp_date_filter_info_container'>
                                    <IoIosInformationCircleOutline size={20} className='rp_date_filter_info' />
                                </div>
                            </Tooltip>
                        </div>
                    </div>
                    {Period === 4 && (
                        <div className='rp_datainformada'>
                            <div>
                                <label className='label_white'>Data início:</label>
                                <input id='startdaterp' onChange={setInformedDate} className='input_date' onKeyDown={(e) => e.preventDefault()} onPaste={(e) => e.preventDefault()} type='date' min='2000-01-01' max='2030-01-01' />
                            </div>
                            <div>
                                <label className='label_white'>Data fim:</label>
                                <input id='enddaterp' onChange={setInformedDate} className='input_date' onKeyDown={(e) => e.preventDefault()} onPaste={(e) => e.preventDefault()} type='date' min='2000-01-01' max='2030-01-01' />
                            </div>
                        </div>
                    )}
                </div>

                <div className='main_div_filter_situacao'>
                    <div className='main_div_filter_situacao_div'>
                        <label className='label_situacao'>Situação:</label>
                        <select onChange={(e) => setFilterandSearch(e.target.value)}>
                            <option>Todos</option>
                            <option>Em preparação</option>
                            <option>Devolvidas</option>
                            <option>Canceladas</option>
                        </select>
                    </div>
                </div>

                <div className='div_main_columns'>
                    <div className='div_columns'>
                        <div className='div_column rp_acc_id'><label id='count' onClick={(e) => sortColumn(e.target.id)}>NÚMERO</label>{Column === 'count' && Order ? <IoMdArrowDropdown /> : Column === 'count' && Order === false ? <IoMdArrowDropup /> : null}</div>
                        <div className='div_column rp_acc_date'><label id='datapagamento' onClick={(e) => sortColumn(e.target.id)}>DATA PAG.</label>{Column === 'datapagamento' && Order ? <IoMdArrowDropdown /> : Column === 'datapagamento' && Order === false ? <IoMdArrowDropup /> : null}</div>
                        <div className='div_column rp_acc_nf'><label id='notafiscal' onClick={(e) => sortColumn(e.target.id)}>NOTA FISCAL</label>{Column === 'notafiscal' && Order ? <IoMdArrowDropdown /> : Column === 'notafiscal' && Order === false ? <IoMdArrowDropup /> : null}</div>
                        <div className='div_column rp_acc_fav'><label id='favorecido' onClick={(e) => sortColumn(e.target.id)}>FAVORECIDO</label>{Column === 'favorecido' && Order ? <IoMdArrowDropdown /> : Column === 'favorecido' && Order === false ? <IoMdArrowDropup /> : null}</div>
                        <div className='div_column rp_acc_proj'><label id='projeto' onClick={(e) => sortColumn(e.target.id)}>PROJETO</label>{Column === 'projeto' && Order ? <IoMdArrowDropdown /> : Column === 'projeto' && Order === false ? <IoMdArrowDropup /> : null}</div>
                        <div className='div_column rp_acc_cc'><label id='centrodecustos' onClick={(e) => sortColumn(e.target.id)}>C. CUSTO</label>{Column === 'centrodecustos' && Order ? <IoMdArrowDropdown /> : Column === 'centrodecustos' && Order === false ? <IoMdArrowDropup /> : null}</div>
                        <div className='div_column rp_acc_val'><label id='total' onClick={(e) => sortColumn(e.target.id)}>VALOR</label>{Column === 'total' && Order ? <IoMdArrowDropdown /> : Column === 'total' && Order === false ? <IoMdArrowDropup /> : null}</div>
                        <div className='rp_acc_actions' style={{ visibility: 'hidden', pointerEvents: 'none' }}>
                            <span className='rp_acc_action_btn' /><span className='rp_acc_action_btn' /><span className='rp_acc_action_btn' /><span className='rp_acc_action_btn' /><span className='rp_acc_action_btn' />
                        </div>
                    </div>

                    {Loading
                        ? <div className='div_main_info_columns'><label className='div_info_columns_loading_label'>Carregando...</label></div>
                        : RPs?.content?.filter(rp => !isMatriz ? sameProjectGroup(rp.projeto?.name, userData.project) : matrizSubProject ? sameProjectGroup(rp.projeto?.name, matrizSubProject) : true)
                            .filter(rp => rp.department === 'COMPRAS')
                            .map((rp, index) => (
                                <div className='rp_acc_item' key={index}>
                                    <div
                                        className={`rp_acc_header${view[index] ? ' open' : ''}`}
                                        style={{ borderLeftColor: statusColor(rp, isMatriz) }}
                                        onClick={async () => { setRPID(rp.id); await getSignature1(rp.rp_signature1); await getSignature2(rp.rp_signature2); await getSignatureContratos(rp.rp_signature_contratos); viewpdf(index) }}
                                    >
                                        <span className='rp_acc_arrow'>{view[index] ? '▼' : '▶'}</span>
                                        <div className='rp_acc_summary' style={{ color: statusColor(rp, isMatriz) }}>
                                            <Tooltip title={rp.id} placement='top-start'><span className='rp_acc_field rp_acc_id'>{rp.id}</span></Tooltip>
                                            <Tooltip title={rp.datapagamento} placement='top-start'><span className='rp_acc_field rp_acc_date'>{rp.datapagamento}</span></Tooltip>
                                            <Tooltip title={rp.notafiscal} placement='top-start'>
                                                <span className='rp_acc_field rp_acc_nf'>{rp.notafiscal}</span>
                                            </Tooltip>
                                            <Tooltip title={rp.favorecido} placement='top-start'>
                                                <span className='rp_acc_field rp_acc_fav'>{rp.favorecido || 'SEM FAVORECIDO'}</span>
                                            </Tooltip>
                                            <Tooltip title={rp.projeto?.name} placement='top-start'><span className='rp_acc_field rp_acc_proj'>{rp.projeto?.name}</span></Tooltip>
                                            <Tooltip title={rp.centrodecustos?.name} placement='top-start'><span className='rp_acc_field rp_acc_cc'>{rp.centrodecustos?.name}</span></Tooltip>
                                            <Tooltip title={rp.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} placement='top-start'><span className='rp_acc_field rp_acc_val'>{rp.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span></Tooltip>
                                        </div>
                                        <div className='rp_acc_actions' onClick={e => e.stopPropagation()}>
                                            <Tooltip title={getStageLabel(rp)} placement='top' componentsProps={{ tooltip: { sx: { textAlign: 'left' } } }}>
                                                <span className='rp_acc_action_btn'><IoIosInformationCircleOutline size={15} style={{ color: 'lightblue' }} /></span>
                                            </Tooltip>
                                            {(rp.status && rp.rejected && ((!isMatriz && rp.projetoEmitido !== 'MATRIZ') || (isMatriz && rp.projetoEmitido === 'MATRIZ'))) || (!rp.status && ((isMatriz && rp.projetoEmitido === 'MATRIZ' && !rp.aprovacaoCompras) || (!isMatriz && !rp.aprovacaoCompras)))
                                                ? <Tooltip title='Cancelar' placement='top'><span className='rp_acc_action_btn danger' onClick={() => cancelRP(rp.id)}><MdBlock size={16} /></span></Tooltip>
                                                : rp.projetoEmitido !== 'MATRIZ' && !rp.aprovacaomatriz && isMatriz
                                                    ? <Tooltip title='Devolver' placement='top'><span className='rp_acc_action_btn warning' onClick={() => { setcancel(rp.id); openDevolucaoDialog() }}><IoIosReturnLeft size={16} /></span></Tooltip>
                                                    : <span className='rp_acc_action_btn spacer' />
                                            }
                                            <Tooltip title='Salvar modelo' placement='top'>
                                                <span className='rp_acc_action_btn' onClick={() => saveModel(rp.id)}><IoIosSave size={16} /></span>
                                            </Tooltip>
                                            <Tooltip title='Editar' placement='top'>
                                                <span className='rp_acc_action_btn' style={{ visibility: (rp.rejected || rp.status || !((!isMatriz && rp.prontoParaAprovacaoProjeto) || (rp.projetoEmitido === 'MATRIZ' && (rp.aprovacaoCompras || rp.aprovacaoGerenciaMatriz)))) ? 'visible' : 'hidden' }} onClick={() => rpEditOpen(rp.id)}><FaPencilAlt size={14} /></span>
                                            </Tooltip>
                                            <Tooltip title='Pronto para aprovação' placement='top'>
                                                <span className='rp_acc_action_btn confirm' style={{ visibility: ((isMatriz && !rp.aprovacaomatriz) || (!isMatriz && !rp.prontoParaAprovacaoProjeto)) ? 'visible' : 'hidden' }} onClick={(e) => prontoAprovacao(e, rp.id)}><GiConfirmed size={16} /></span>
                                            </Tooltip>
                                        </div>
                                    </div>

                                    {view[index] && (
                                        <div className='rp_acc_body div_pdfview_info rp_body_layout'>
                                            <PDFViewer style={{ height: '80vh', width: '100%' }}>
                                                <RPpdf assinatura1={signature1} assinatura2={signature2} assinaturaContratos={signatureContratos} rpaprovacaoOrcamento={rp.aprovacaoOrcamento ? '/assets/carimboOrcamento.png' : null} rplancamentocompras={rp.lancamentoCompras} rpdepartment={rp.department} documento={rp.documento} dataemissao={rp.dataemissao} datapagamento={rp.datapagamento} favorecido={rp.favorecido} centrodecustos={rp.centrodecustos?.name} debprojeto={rp.projeto?.name} rporcamento={rp.orcamento} rprubrica={`${rp.rubrica?.code} - ${rp.rubrica?.name}`} rpclassefinanceira={`${rp.classefinanceira?.code} - ${rp.classefinanceira?.name}`} rpitems={rp.rpitems} rpdesc={rp.desc} rptotal={rp.total} rppag={rp.pagamento} rpanexo={rp.anexo} rpanexos={RPView} rpbancon={rp.banco_n} rpbanconome={rp.banco_nome} rpagencian={rp.agencia_n} rpagencianome={rp.agencia_nome} rpccn={rp.cc_n} rpid={rp.id} rpclassificacao={rp.classificacao} rprateiocc={rp.rateioCentrosDeCusto} rpstatus={rp.status} contaprovisao={rp.contaprovisao} contaexecucao={rp.contaexecucao} />
                                            </PDFViewer>

                                            <div className='rp_sidepanel_header'>
                                                {RPHistory.length > 0
                                                    ? <label className='label_datacriacao'>{RPHistory[0].action + ' em ' + RPHistory[0].time + ' por ' + RPHistory[0].userName}</label>
                                                    : <label className='label_datacriacao'>{rp.datacriacao}</label>
                                                }
                                                {Details
                                                    ? <AiFillMinusSquare className='sidepanel_toggle_icon' onClick={showDetails} />
                                                    : <AiFillPlusSquare className='sidepanel_toggle_icon' onClick={showDetails} />
                                                }
                                                <div className='div_downloadpdf'>
                                                    <PDFDownload assinatura1={signature1} assinatura2={signature2} assinaturaContratos={signatureContratos} rpaprovacaoOrcamento={rp.aprovacaoOrcamento ? '/assets/carimboOrcamento.png' : null} rplancamentocompras={rp.lancamentoCompras} rpdepartment={rp.department} documento={rp.documento} dataemissao={rp.dataemissao} datapagamento={rp.datapagamento} favorecido={rp.favorecido} centrodecustos={rp.centrodecustos?.name} debprojeto={rp.projeto?.name} rporcamento={rp.orcamento} rprubrica={`${rp.rubrica?.code} - ${rp.rubrica?.name}`} rpclassefinanceira={`${rp.classefinanceira?.code} - ${rp.classefinanceira?.name}`} rpitems={rp.rpitems} rpdesc={rp.desc} rptotal={rp.total} rppag={rp.pagamento} rpanexo={rp.anexo} rpanexos={RPView} rpbancon={rp.banco_n} rpbanconome={rp.banco_nome} rpagencian={rp.agencia_n} rpagencianome={rp.agencia_nome} rpccn={rp.cc_n} rpid={rp.id} rpclassificacao={rp.classificacao} rprateiocc={rp.rateioCentrosDeCusto} rpstatus={rp.status} contaprovisao={rp.contaprovisao} contaexecucao={rp.contaexecucao} />
                                                </div>
                                            </div>

                                            {Details && (
                                                RPHistory.length > 0
                                                    ? RPHistory.filter(h => !h.action.includes('Emissão') && h.action !== 'Erro ao criar RP').map((h, i) => (
                                                        <label key={i} className='label_datacriacao'>{`${h.action} em ${h.time} por ${h.userName}`}</label>
                                                    ))
                                                    : <>
                                                        <label className='label_datacriacao'>{rp.dataProntoParaAprovacaoProjeto}</label>
                                                        <label className='label_datacriacao'>{rp.dataAprovacaoRH}</label>
                                                        {rp.project === 'MATRIZ' && <label className='label_datacriacao'>{rp.dataAprovacaoMatriz}</label>}
                                                        <label className='label_datacriacao'>{rp.dataAprovacaoCompras}</label>
                                                        <label className='label_datacriacao'>{rp.dataAprovacaoAdministrativo}</label>
                                                        {rp.project !== 'MATRIZ' && <label className='label_datacriacao'>{rp.dataAprovacaoMatriz}</label>}
                                                        <label className='label_datacriacao'>{rp.dataAprovacaoGerenciaMatriz}</label>
                                                        <label className='label_datacriacao'>{rp.dataAprovacaoContratos}</label>
                                                        <label className='label_datacriacao'>{rp.dataAprovacaoOrcamento}</label>
                                                        <label className='label_datacriacao'>{rp.financeirorecebimento}</label>
                                                    </>
                                            )}

                                            {rp.rejectedreason && (
                                                <div className='div_rejectedreason'>
                                                    <label className='label_rejectedreason'>{rp.rejectedreason}</label>
                                                </div>
                                            )}

                                            {!rp.aprovacaomatriz && isMatriz && (
                                                <form onSubmit={(e) => sendOrcamento(e, rp.id)} className='orcamento_form'>
                                                    <Select
                                                        id='orcamento'
                                                        styles={customOption}
                                                        isClearable={false}
                                                        required
                                                        isSearchable
                                                        className='orcamento_select'
                                                        classNamePrefix='orcamento'
                                                        getOptionLabel={(o) => o.orcamento}
                                                        getOptionValue={(o) => o.orcamento}
                                                        options={orçamentos.filter(o => o.projeto === rp.projeto?.name).sort((a, b) => b.orcamento.localeCompare(a.orcamento))}
                                                        placeholder='Selecione um orçamento'
                                                        onChange={(e) => setOrcamento(e.orcamento)}
                                                        isLoading={orçamentos.length === 0}
                                                        noOptionsMessage={() => 'Sem opções, é possível que seja necessário selecionar um projeto antes de continuar...'}
                                                        loadingMessage={() => 'Carregando orçamentos, aguarde...'}
                                                    />
                                                    <button className='orcamento_submit_btn' type='submit'>
                                                        <GiConfirmed className='pdf_confirm_button' size={20} />
                                                    </button>
                                                </form>
                                            )}

                                            {PDFAnexos && (
                                                <div onClick={handleClickDialog} className='anexos_header_div'>
                                                    <label className='label_anexos'>Anexos</label>
                                                    {PDFViewAnexos ? <IoIosEye className='anexos_eye_icon' /> : <IoIosEyeOff className='anexos_eye_icon' />}
                                                </div>
                                            )}

                                            <div className='div_main_anexos'>
                                                {loadingAnexos
                                                    ? <div className='div_main_anexos_files'><label style={{ color: 'white' }}>Carregando anexos...</label></div>
                                                    : <SortableAnexos
                                                        anexos={RPView || []}
                                                        setAnexos={setRPView}
                                                        onDownload={base64ToArrayBuffer}
                                                        onDelete={deleteAnexo}
                                                        canDelete={(isMatriz && !rp.aprovacaomatriz) || (!isMatriz && !rp.prontoParaAprovacaoProjeto)}
                                                        onReorder={ids => axiosInstance.patch('/rp/anexos/order', ids, { headers })}
                                                    />
                                                }
                                                {((isMatriz && !rp.aprovacaomatriz) || (!isMatriz && !rp.prontoParaAprovacaoProjeto)) && (
                                                    <div className='div_addfiles'>
                                                        <label className='label_choose_files' htmlFor='files'>Escolher arquivos</label>
                                                        <input className='input_files' id='files' type='file' multiple />
                                                        <button onClick={() => addFiles(rp.id)} className='button_sendfiles' type='button'>Enviar anexos</button>
                                                    </div>
                                                )}
                                            </div>

                                            {!rp.lancamentoCompras && isMatriz && (
                                                <div>
                                                    <input className='lancamento_compras_btn' type='button' value='Lançamento Compras' onClick={() => lancamentoCompras(rp.id)} />
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))
                    }
                </div>

                {pages()}
                <div className='div_pagination'>
                    <ReactPaginate
                        marginPagesDisplayed={1}
                        pageRangeDisplayed={2}
                        containerClassName='pagination'
                        breakClassName='page-break'
                        breakLinkClassName='page-breaklink'
                        pageClassName='page-item'
                        pageLinkClassName='page-link'
                        previousClassName='page-item'
                        previousLinkClassName='page-previous-next'
                        nextClassName='page-item'
                        nextLinkClassName='page-previous-next'
                        activeLinkClassName='page-active'
                        previousLabel='<'
                        nextLabel='>'
                        breakLabel='...'
                        forcePage={CPage}
                        pageCount={NPages.length === 0 ? 1 : NPages.length}
                        onPageChange={(e) => { setCPage(e.selected); viewpdf(null) }}
                    />
                </div>
                </>)}

                {activeTab === 'projeto' && (<>
                    <form className='rp_ctrl_search_bar' onSubmit={handleProjetoSearch}>
                        <select className='rp_ctrl_filter_select' value={ProjetoFiltertype} onChange={e => setProjetoFiltertype(e.target.value)}>
                            <option>Favorecido</option>
                            <option>Número da RP</option>
                            <option>Nota Fiscal</option>
                            <option>Projeto</option>
                            <option>Centro de custos</option>
                            <option>Rubrica</option>
                            <option>Classe Financeira</option>
                            <option>Feito por</option>
                        </select>
                        <input className='rp_ctrl_search_input' type='text' placeholder='Pesquisar e pressionar Enter...' value={ProjetoSearch} onChange={e => setProjetoSearch(e.target.value)} />
                        <button type='submit' className='rp_ctrl_search_icon'><AiOutlineSearch size={16} /></button>
                    </form>
                    <div className='div_main_columns'>
                        <div className='div_columns'>
                            <div className='div_column rp_acc_id'>NÚMERO</div>
                            <div className='div_column rp_acc_date'>DATA PAG.</div>
                            <div className='div_column rp_acc_nf'>NOTA FISCAL</div>
                            <div className='div_column rp_acc_fav'>FAVORECIDO</div>
                            <div className='div_column rp_acc_proj'>PROJETO</div>
                            <div className='div_column rp_acc_cc'>C. CUSTO</div>
                            <div className='div_column rp_acc_val'>VALOR</div>
                        </div>
                        {ProjetoLoading
                            ? <div className='div_main_info_columns'><label className='div_info_columns_loading_label'>Carregando...</label></div>
                            : ProjetoRPs.content.map((rp, index) => (
                                <div className='rp_acc_item' key={rp.id}>
                                    <div
                                        className={`rp_acc_header${projetoView[index] ? ' open' : ''}`}
                                        style={{ borderLeftColor: statusColor(rp, isMatriz) }}
                                        onClick={() => toggleProjetoView(index)}
                                    >
                                        <span className='rp_acc_arrow'>{projetoView[index] ? '▼' : '▶'}</span>
                                        <div className='rp_acc_summary' style={{ color: statusColor(rp, isMatriz) }}>
                                            <Tooltip title={rp.id} placement='top-start'><span className='rp_acc_field rp_acc_id'>{rp.id}</span></Tooltip>
                                            <Tooltip title={rp.datapagamento} placement='top-start'><span className='rp_acc_field rp_acc_date'>{rp.datapagamento}</span></Tooltip>
                                            <Tooltip title={rp.notafiscal} placement='top-start'><span className='rp_acc_field rp_acc_nf'>{rp.notafiscal}</span></Tooltip>
                                            <Tooltip title={rp.favorecido} placement='top-start'><span className='rp_acc_field rp_acc_fav'>{rp.favorecido || 'SEM FAVORECIDO'}</span></Tooltip>
                                            <Tooltip title={rp.projeto?.name} placement='top-start'><span className='rp_acc_field rp_acc_proj'>{rp.projeto?.name}</span></Tooltip>
                                            <Tooltip title={rp.centrodecustos?.name} placement='top-start'><span className='rp_acc_field rp_acc_cc'>{rp.centrodecustos?.name}</span></Tooltip>
                                            <Tooltip title={rp.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} placement='top-start'><span className='rp_acc_field rp_acc_val'>{rp.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span></Tooltip>
                                        </div>
                                        <div className='rp_acc_actions' onClick={e => e.stopPropagation()}>
                                            <Tooltip title={getStageLabel(rp)} placement='top-start' componentsProps={{ tooltip: { sx: { textAlign: 'left' } } }}>
                                                <span className='rp_acc_action_btn'><IoIosInformationCircleOutline size={15} style={{ color: 'lightblue' }} /></span>
                                            </Tooltip>
                                        </div>
                                    </div>
                                    {projetoView[index] && (
                                        <div className='rp_acc_body div_pdfview_info rp_body_layout'>
                                            <PDFViewer style={{ height: '80vh', width: '100%' }}>
                                                <RPpdf assinatura1={null} assinatura2={null} assinaturaContratos={null} rpaprovacaoOrcamento={null} rplancamentocompras={rp.lancamentoCompras} rpdepartment={rp.department} documento={rp.documento} dataemissao={rp.dataemissao} datapagamento={rp.datapagamento} favorecido={rp.favorecido} centrodecustos={rp.centrodecustos?.name} debprojeto={rp.projeto?.name} rporcamento={rp.orcamento} rprubrica={`${rp.rubrica?.code} - ${rp.rubrica?.name}`} rpclassefinanceira={`${rp.classefinanceira?.code} - ${rp.classefinanceira?.name}`} rpitems={rp.rpitems} rpdesc={rp.desc} rptotal={rp.total} rppag={rp.pagamento} rpanexo={rp.anexo} rpanexos={null} rpbancon={rp.banco_n} rpbanconome={rp.banco_nome} rpagencian={rp.agencia_n} rpagencianome={rp.agencia_nome} rpccn={rp.cc_n} rpid={rp.id} rpclassificacao={rp.classificacao} rprateiocc={rp.rateioCentrosDeCusto} rpstatus={rp.status} contaprovisao={rp.contaprovisao} contaexecucao={rp.contaexecucao} />
                                            </PDFViewer>
                                            <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
                                                <label className='label_datacriacao'>{rp.datacriacao}</label>
                                                <div className='div_downloadpdf'>
                                                    <PDFDownload assinatura1={null} assinatura2={null} assinaturaContratos={null} rpaprovacaoOrcamento={null} rplancamentocompras={rp.lancamentoCompras} rpdepartment={rp.department} documento={rp.documento} dataemissao={rp.dataemissao} datapagamento={rp.datapagamento} favorecido={rp.favorecido} centrodecustos={rp.centrodecustos?.name} debprojeto={rp.projeto?.name} rporcamento={rp.orcamento} rprubrica={`${rp.rubrica?.code} - ${rp.rubrica?.name}`} rpclassefinanceira={`${rp.classefinanceira?.code} - ${rp.classefinanceira?.name}`} rpitems={rp.rpitems} rpdesc={rp.desc} rptotal={rp.total} rppag={rp.pagamento} rpanexo={rp.anexo} rpanexos={null} rpbancon={rp.banco_n} rpbanconome={rp.banco_nome} rpagencian={rp.agencia_n} rpagencianome={rp.agencia_nome} rpccn={rp.cc_n} rpid={rp.id} rpclassificacao={rp.classificacao} rprateiocc={rp.rateioCentrosDeCusto} rpstatus={rp.status} contaprovisao={rp.contaprovisao} contaexecucao={rp.contaexecucao} />
                                                </div>
                                            </div>
                                            {rp.rejectedreason && (
                                                <div className='div_rejectedreason'>
                                                    <label className='label_rejectedreason'>{rp.rejectedreason}</label>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            ))
                        }
                        {ProjetoRPs.totalPages > 1 && (
                            <div className='div_pagination'>
                                <ReactPaginate
                                    marginPagesDisplayed={1} pageRangeDisplayed={2}
                                    containerClassName='pagination' breakClassName='page-break' breakLinkClassName='page-breaklink'
                                    pageClassName='page-item' pageLinkClassName='page-link'
                                    previousClassName='page-item' previousLinkClassName='page-previous-next'
                                    nextClassName='page-item' nextLinkClassName='page-previous-next'
                                    activeLinkClassName='page-active'
                                    previousLabel='<' nextLabel='>' breakLabel='...'
                                    forcePage={projetoCPage} pageCount={ProjetoRPs.totalPages}
                                    onPageChange={e => setProjetoCPage(e.selected)}
                                />
                            </div>
                        )}
                    </div>
                </>)}

                <Link to='/rp'><div className='redirect_rps'><IoIosArrowBack size='40px' /></div></Link>
                <Link to='/modelorp'><div className='redirect_rpsforward'><IoIosArrowForward size='40px' /></div></Link>
            </div>

            <RPEditModal
                editRP={editRP}
                editFavorecido={editFavorecido}
                LoadingDoc={LoadingDoc}
                Favorecidos={Favorecidos}
                Projetos={Projetos}
                currentCenc={currentCenc}
                currentRubrica={currentRubrica}
                currentClasseFinanceira={currentClasseFinanceira}
                currentFP={currentFP}
                selectedRubrica={selectedRubrica}
                selectedCFinanceira={selectedCFinanceira}
                SelectedCenC={SelectedCenC}
                rateioEditCC={rateioEditCC}
                setRateioEditCC={setRateioEditCC}
                editDataRP={editDataRP}
                editRPProject={editRPProject}
                editRPCentrodeCustos={editRPCentrodeCustos}
                editRPRubrica={editRPRubrica}
                editRPClasseFinanceira={editRPClasseFinanceira}
                editDataRPItems={editDataRPItems}
                sendEditRP={sendEditRP}
                addItems={addItems}
                delItems={delItems}
                onFavorecidoChange={onFavorecidoChange}
                setCurrentFP={setCurrentFP}
                setEditFavorecido={setEditFavorecido}
            />

            <dialog id='devolucaoDialog' className='dialog_modal'>
                <div className='dialog_modal_div'>
                    <div className='div_backarrow'>
                        <button onClick={closeDevolucaoDialog} className='dialog_modal_div_button'>
                            <IoMdArrowBack className='dialog_backarrow' size={20} />
                        </button>
                    </div>
                    <div className='div_reject'>
                        <form className='div_reject_form' onSubmit={(e) => devolverRP(e, cancel)}>
                            <div className='div_reject_desc'>
                                <div className='div_reject_desc_label'>
                                    <label className='label_reject_desc'>Descreva o motivo da devolução:</label>
                                </div>
                                <textarea id='devolucao_reason' className='dialog_reason_desc' required></textarea>
                            </div>
                            <div className='dialog_reason_submit_button'>
                                <input className='reason_submit_button' type='submit' />
                            </div>
                        </form>
                    </div>
                </div>
            </dialog>

            {LoadingAnimation && (
                <div style={{ position: 'fixed', top: '90%', right: 0 }}>
                    <FourSquare size='small' color='lightblue' />
                </div>
            )}

            {PDFViewAnexos && (
                <div ref={pdfViewRef} style={{ zIndex: 11, position: 'fixed', top: 10, left: 50, right: 50 }}>
                    <PDFView rpanexos={RPView} />
                </div>
            )}
        </div>
    )
}
