import './AprovacaoContratos.css'
import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../../Components/Contexts/AuthContext'
import { Tooltip } from '@mui/material'
import { PDFViewer } from '@react-pdf/renderer'
import RPpdf from '../../Controle de RPs/RPpdf'
import { GiConfirmed } from 'react-icons/gi'
import { IoMdArrowBack, IoMdArrowRoundBack, IoIosEye, IoIosEyeOff, IoMdRefresh } from 'react-icons/io'
import { AiFillPlusSquare, AiFillMinusSquare, AiOutlineSearch } from 'react-icons/ai'
import { MdBlock } from 'react-icons/md'
import Head from '../../../Components/Head'
import PDFDownload from '../../Controle de RPs/PDFDownload'
import { FourSquare } from 'react-loading-indicators'
import PDFView from '../../Controle de RPs/PDFview'
import { useApprovalPage } from '../../../Components/Hooks/useApprovalPage'
import axiosInstance from '../../../Components/Axios/axios'
import { getSetorAtual } from '../../../Components/Utils/rpStageLabel'
import ReactPaginate from 'react-paginate'

const statusColor = (rp) =>
    rp.status && rp.rejected ? 'orange'
    : rp.status ? '#F40B0B'
    : 'white'

export const AprovacaoContratos = () => {
    const { userData, headers } = useContext(AuthContext)

    const {
        signature1, signature2,
        RPs, RPView, view, Loading, Details, PDFAnexos, PDFViewAnexos,
        LoadingAnimation, loadingAnexos, RPID, setRPID, pdfViewRef,
        viewpdf, base64ToArrayBuffer, loadSignaturesAndOpen,
        deleteAnexo, addFiles, getAllRP,
        aprovarRP, openModal, closeModal, rejectRP, showDetails, handleClickDialog,
    } = useApprovalPage('/rp/contratos/aprovacao', '/rp/contratos/approve', '/rp/reject/matriz')

    async function salvarClassificacao(rpId, value) {
        await axiosInstance.patch(`/rp/contratos/classificacao/${rpId}?value=${encodeURIComponent(value)}`, {}, { headers })
        getAllRP()
    }

    const [activeTab, setActiveTab] = useState('aprovacao')
    const [Search, setSearch] = useState('')
    const [Filtertype, setFiltertype] = useState('Favorecido')
    const [RastreioRPs, setRastreioRPs] = useState({ content: [], totalPages: 0 })
    const [RastreioLoading, setRastreioLoading] = useState(false)
    const [RastreioCPage, setRastreioCPage] = useState(0)
    const [rastreioQuery, setRastreioQuery] = useState({ type: 'Favorecido', search: '' })
    const [rastreioTrigger, setRastreioTrigger] = useState(false)
    const [rastreioInitialized, setRastreioInitialized] = useState(false)

    useEffect(() => {
        if (!rastreioInitialized) return
        setRastreioLoading(true)
        axiosInstance.get(`/rp/contratos/rastreio?page=${RastreioCPage}&filterType=${rastreioQuery.type}&filterSearch=${rastreioQuery.search}`, { headers })
            .then(r => setRastreioRPs(r.data))
            .catch(() => setRastreioRPs({ content: [], totalPages: 0 }))
            .finally(() => setRastreioLoading(false))
    }, [rastreioInitialized, RastreioCPage, rastreioQuery, rastreioTrigger])

    const canApprove = userData.role === 'CONTRATOS' || userData.department === 'CONTRATOS'

    const approvalFiltered = Search.trim()
        ? (RPs || []).filter(rp => {
            const q = Search.toUpperCase()
            switch (Filtertype) {
                case 'Número da RP':       return rp.id?.toString().toUpperCase().includes(q)
                case 'Projeto':            return rp.projeto?.name?.toString().toUpperCase().includes(q)
                case 'Centro de custos':   return rp.centrodecustos?.name?.toString().toUpperCase().includes(q)
                case 'Nota Fiscal':        return rp.notafiscal?.toString().toUpperCase().includes(q)
                case 'Rubrica':            return `${rp.rubrica?.code ?? ''} ${rp.rubrica?.name ?? ''}`.toUpperCase().includes(q)
                case 'Classe Financeira':  return `${rp.classefinanceira?.code ?? ''} ${rp.classefinanceira?.name ?? ''}`.toUpperCase().includes(q)
                case 'Feito por':          return rp.datacriacao?.toString().toUpperCase().includes(q)
                default:                   return rp.favorecido?.toString().toUpperCase().includes(q)
            }
        })
        : (RPs || [])

    const filteredList = activeTab === 'aprovacao' ? approvalFiltered : (RastreioRPs.content || [])

    const isLoading = activeTab === 'aprovacao' ? Loading : RastreioLoading

    function handleSearch(e) {
        e.preventDefault()
        if (activeTab === 'rastreio') {
            setRastreioCPage(0)
            setRastreioQuery({ type: Filtertype, search: Search.toUpperCase() })
        }
    }

    return (
        <div style={{ pointerEvents: LoadingAnimation ? 'none' : 'auto' }}>
            <Head title="Aprovação de RPs - Contratos" />
            <div
                className={LoadingAnimation || PDFViewAnexos ? 'main_div_rp_loading' : 'main_div_rp'}
                style={{ pointerEvents: PDFViewAnexos ? 'none' : 'auto' }}
            >
                <div className='contratos_tabs'>
                    <button
                        className={`contratos_tab${activeTab === 'aprovacao' ? ' active' : ''}`}
                        onClick={() => { setActiveTab('aprovacao'); setSearch('') }}
                    >
                        Aprovações
                    </button>
                    <button
                        className={`contratos_tab${activeTab === 'rastreio' ? ' active' : ''}`}
                        onClick={() => { setActiveTab('rastreio'); setSearch(''); setRastreioInitialized(true) }}
                    >
                        Rastreio
                    </button>
                    {activeTab === 'rastreio' && (
                        <button className='contratos_tab_refresh' onClick={() => setRastreioTrigger(t => !t)}>
                            <IoMdRefresh size={15} />
                        </button>
                    )}
                </div>

                <form className='contratos_search_bar' onSubmit={handleSearch}>
                    <select className='contratos_filter_select' value={Filtertype} onChange={e => setFiltertype(e.target.value)}>
                        <option>Favorecido</option>
                        <option>Número da RP</option>
                        <option>Nota Fiscal</option>
                        <option>Projeto</option>
                        <option>Centro de custos</option>
                        <option>Rubrica</option>
                        <option>Classe Financeira</option>
                        <option>Feito por</option>
                    </select>
                    <input
                        className='contratos_search_input'
                        type='text'
                        placeholder={activeTab === 'rastreio' ? 'Pesquisar e pressionar Enter...' : 'Pesquisar...'}
                        value={Search}
                        onChange={e => setSearch(e.target.value)}
                    />
                    <button type='submit' className='contratos_search_icon'><AiOutlineSearch size={16} /></button>
                </form>

                <div className='div_main_columns'>
                    <div className='div_columns'>
                        <div className='div_column rp_acc_id'>NÚMERO</div>
                        <div className='div_column rp_acc_date'>COMPETÊNCIA</div>
                        <div className='div_column rp_acc_nf'>NOTA FISCAL</div>
                        {activeTab === 'rastreio' && <div className='div_column rp_acc_setor'>SETOR ATUAL</div>}
                        <div className='div_column rp_acc_fav'>FAVORECIDO</div>
                        <div className='div_column rp_acc_proj'>PROJETO</div>
                        <div className='div_column rp_acc_cc'>C. CUSTO</div>
                        <div className='div_column rp_acc_val'>VALOR</div>
                    </div>

                    {isLoading
                        ? <div className='div_main_info_columns' style={{ display: 'flex', justifyContent: 'center', padding: '40px 0' }}><FourSquare size='medium' color='lightblue' /></div>
                        : filteredList.map((rp, index) => {
                            const color = statusColor(rp)
                            return (
                                <div className='rp_acc_item' key={rp.id}>
                                    <div
                                        className={`rp_acc_header${view[index] ? ' open' : ''}`}
                                        style={{ borderLeftColor: color }}
                                        onClick={() => { setRPID(rp.id); loadSignaturesAndOpen(index, rp.rp_signature1, rp.rp_signature2) }}
                                    >
                                        <span className='rp_acc_arrow'>{view[index] ? '▼' : '▶'}</span>
                                        <div className='rp_acc_summary' style={{ color }}>
                                            <Tooltip title={rp.id} placement='top-start'><span className='rp_acc_field rp_acc_id'>{rp.id}</span></Tooltip>
                                            <Tooltip title={rp.competencia} placement='top-start'><span className='rp_acc_field rp_acc_date'>{rp.competencia}</span></Tooltip>
                                            <Tooltip title={rp.notafiscal} placement='top-start'>
                                                <span className='rp_acc_field rp_acc_nf'>{rp.notafiscal}</span>
                                            </Tooltip>
                                            {activeTab === 'rastreio' && <span className='rp_acc_field rp_acc_setor'>{getSetorAtual(rp)}</span>}
                                            <Tooltip title={rp.favorecido} placement='top-start'>
                                                <span className='rp_acc_field rp_acc_fav'>{rp.favorecido || 'SEM FAVORECIDO'}</span>
                                            </Tooltip>
                                            <Tooltip title={rp.projeto?.name} placement='top-start'><span className='rp_acc_field rp_acc_proj'>{rp.projeto?.name}</span></Tooltip>
                                            <Tooltip title={rp.centrodecustos?.name} placement='top-start'><span className='rp_acc_field rp_acc_cc'>{rp.centrodecustos?.name}</span></Tooltip>
                                            <Tooltip title={rp.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} placement='top-start'><span className='rp_acc_field rp_acc_val'>{rp.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span></Tooltip>
                                        </div>
                                    </div>

                                    {view[index] && (
                                        <div className='rp_acc_body div_pdfview_info rp_body_layout'>
                                            <PDFViewer style={{ height: '80vh', width: '100%' }}>
                                                <RPpdf assinatura1={signature1} assinatura2={signature2} rpaprovacaoOrcamento={rp.aprovacaoOrcamento ? '/assets/carimboOrcamento.png' : null} rplancamentocompras={rp.lancamentoCompras} rpdepartment={rp.department} documento={rp.documento} dataemissao={rp.dataemissao} datapagamento={rp.datapagamento} favorecido={rp.favorecido} centrodecustos={rp.centrodecustos?.name} debprojeto={rp.projeto?.name} rporcamento={rp.orcamento} rprubrica={`${rp.rubrica?.code} - ${rp.rubrica?.name}`} rpclassefinanceira={`${rp.classefinanceira?.code} - ${rp.classefinanceira?.name}`} rpitems={rp.rpitems} rpdesc={rp.desc} rptotal={rp.total} rppag={rp.pagamento} rpanexo={rp.anexo} rpanexos={RPView} rpbancon={rp.banco_n} rpbanconome={rp.banco_nome} rpagencian={rp.agencia_n} rpagencianome={rp.agencia_nome} rpccn={rp.cc_n} rpid={rp.id} rpclassificacao={rp.classificacao} rprateiocc={rp.rateioCentrosDeCusto} rpstatus={rp.status} contaprovisao={rp.contaprovisao} contaexecucao={rp.contaexecucao} />
                                            </PDFViewer>

                                            <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
                                                <label className='label_datacriacao'>{rp.datacriacao}</label>
                                                {Details
                                                    ? <AiFillMinusSquare style={{ color: 'white', marginTop: '5px' }} onClick={showDetails} />
                                                    : <AiFillPlusSquare style={{ color: 'white', marginTop: '5px' }} onClick={showDetails} />}
                                                <div className='div_downloadpdf'>
                                                    <PDFDownload assinatura1={signature1} assinatura2={signature2} rpaprovacaoOrcamento={rp.aprovacaoOrcamento ? '/assets/carimboOrcamento.png' : null} rplancamentocompras={rp.lancamentoCompras} rpdepartment={rp.department} documento={rp.documento} dataemissao={rp.dataemissao} datapagamento={rp.datapagamento} favorecido={rp.favorecido} centrodecustos={rp.centrodecustos?.name} debprojeto={rp.projeto?.name} rporcamento={rp.orcamento} rprubrica={`${rp.rubrica?.code} - ${rp.rubrica?.name}`} rpclassefinanceira={`${rp.classefinanceira?.code} - ${rp.classefinanceira?.name}`} rpitems={rp.rpitems} rpdesc={rp.desc} rptotal={rp.total} rppag={rp.pagamento} rpanexo={rp.anexo} rpanexos={RPView} rpbancon={rp.banco_n} rpbanconome={rp.banco_nome} rpagencian={rp.agencia_n} rpagencianome={rp.agencia_nome} rpccn={rp.cc_n} rpid={rp.id} rpclassificacao={rp.classificacao} rprateiocc={rp.rateioCentrosDeCusto} rpstatus={rp.status} contaprovisao={rp.contaprovisao} contaexecucao={rp.contaexecucao} />
                                                </div>
                                            </div>

                                            {Details && (
                                                <>
                                                    <label className='label_datacriacao'>{rp.dataAprovacaoRH}</label>
                                                    <label className='label_datacriacao'>{rp.dataAprovacaoCompras}</label>
                                                    <label className='label_datacriacao'>{rp.dataAprovacaoAdministrativo}</label>
                                                    <label className='label_datacriacao'>{rp.dataAprovacaoContratos}</label>
                                                    <label className='label_datacriacao'>{rp.dataAprovacaoOrcamento}</label>
                                                    <label className='label_datacriacao'>{rp.financeirorecebimento}</label>
                                                </>
                                            )}

                                            {rp.rejectedreason && (
                                                <div className='div_rejectedreason'>
                                                    <label className='label_rejectedreason'>Alterações solicitadas: {rp.rejectedreason}</label>
                                                </div>
                                            )}

                                            {PDFAnexos && (
                                                <div onClick={handleClickDialog} style={{ marginTop: '38px', display: 'flex', flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: '6px', color: 'white', cursor: 'pointer' }}>
                                                    <label className='label_anexos'>Anexos</label>
                                                    {PDFViewAnexos ? <IoIosEye /> : <IoIosEyeOff />}
                                                </div>
                                            )}

                                            <div className='div_main_anexos'>
                                                {!loadingAnexos && RPView
                                                    ? RPView.map((anexo, i) => (
                                                        <div key={i} className='div_main_anexos_files'>
                                                            <label className='label_download_file' onClick={() => base64ToArrayBuffer(anexo.anexo, anexo.originalFilename, anexo.contentType)}>{anexo.originalFilename}</label>
                                                            <div className='button_delete_anexo' onClick={() => deleteAnexo(anexo.id, anexo.originalFilename)}>
                                                                <MdBlock size={12} />
                                                            </div>
                                                        </div>
                                                    ))
                                                    : <div className='div_main_anexos_files'><label style={{ color: 'white' }}>Carregando anexos...</label></div>}
                                                <div className='div_addfiles'>
                                                    <label className='label_choose_files' htmlFor='files'>Escolher arquivos</label>
                                                    <input className='input_files' id='files' type='file' multiple />
                                                    <button onClick={() => addFiles(rp.id)} className='button_sendfiles' type='button'>Enviar anexos</button>
                                                </div>
                                            </div>

                                            <dialog id='modal_dialog' className='dialog_modal'>
                                                <div className='dialog_modal_div'>
                                                    <div className='div_backarrow'>
                                                        <button onClick={closeModal} className='dialog_modal_div_button'><IoMdArrowBack className='dialog_backarrow' size={20} /></button>
                                                    </div>
                                                    <div className='div_reject'>
                                                        <form className='div_reject_form' onSubmit={e => rejectRP(e, rp.id)}>
                                                            <div className='div_reject_desc'>
                                                                <div className='div_reject_desc_label'>
                                                                    <label className='label_reject_desc'>Descreva as alterações a serem feitas:</label>
                                                                </div>
                                                                <textarea id='dialog_reason' className='dialog_reason_desc' required></textarea>
                                                            </div>
                                                            <div className='dialog_reason_submit_button'>
                                                                <input className='reason_submit_button' type='submit' />
                                                            </div>
                                                        </form>
                                                    </div>
                                                </div>
                                            </dialog>

                                            {activeTab === 'aprovacao' && (
                                                <div className='classificacao_contratos_boxes'>
                                                    <button
                                                        type='button'
                                                        className={`classificacao_contratos_btn${rp.classificacaoContratos === 'SERVIÇO' ? ' active' : ''}`}
                                                        onClick={() => salvarClassificacao(rp.id, 'SERVIÇO')}
                                                    >
                                                        Serviço
                                                    </button>
                                                    <button
                                                        type='button'
                                                        className={`classificacao_contratos_btn${rp.classificacaoContratos === 'CONTRATO' ? ' active' : ''}`}
                                                        onClick={() => salvarClassificacao(rp.id, 'CONTRATO')}
                                                    >
                                                        Contrato
                                                    </button>
                                                </div>
                                            )}

                                            <div className='approval_actions'>
                                                <div className='devolver_icon' onClick={openModal}>
                                                    <IoMdArrowRoundBack size={18} />
                                                    <label>Devolução</label>
                                                </div>
                                                {canApprove && activeTab === 'aprovacao' && (
                                                    <div className='confirm_icon' onClick={() => aprovarRP(rp.id)}>
                                                        <GiConfirmed size={18} />
                                                        <label>Aprovar</label>
                                                    </div>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )
                        })}

                    {activeTab === 'rastreio' && RastreioRPs.totalPages > 1 && (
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
                                previousLabel={'<'}
                                nextLabel={'>'}
                                breakLabel={'...'}
                                forcePage={RastreioCPage}
                                pageCount={RastreioRPs.totalPages}
                                onPageChange={e => { setRastreioCPage(e.selected); }}
                            />
                        </div>
                    )}
                </div>
            </div>

            {LoadingAnimation && (
                <div style={{ position: 'fixed', top: '90%', right: 0 }}>
                    <FourSquare size='small' color='lightblue' />
                </div>
            )}

            {PDFViewAnexos && (
                <div ref={pdfViewRef} style={{ zIndex: 11, position: 'fixed', top: 10, left: 50, right: 50 }}>
                    <PDFView rpanexos={RPView} aprovacaoGerencia={true} rpid={RPID} />
                </div>
            )}
        </div>
    )
}
