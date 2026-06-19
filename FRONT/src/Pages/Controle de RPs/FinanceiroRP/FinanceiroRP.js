import { PDFViewer } from '@react-pdf/renderer'
import './FinanceiroRP.css'
import { useContext, useEffect, useRef, useState } from 'react'
import { AuthContext } from '../../../Components/Contexts/AuthContext'
import { AiFillMinusSquare, AiFillPlusSquare, AiOutlineSearch } from 'react-icons/ai'
import { IoIosEye, IoIosEyeOff, IoIosInformationCircleOutline, IoMdArrowBack, IoMdArrowDropdown, IoMdArrowDropup, IoMdArrowRoundBack } from 'react-icons/io'
import ReactPaginate from 'react-paginate'
import axiosInstance from '../../../Components/Axios/axios'
import { Tooltip } from '@mui/material'
import Head from '../../../Components/Head'
import RPpdf from '../RPpdf'
import PDFDownload from '../PDFDownload'
import { FourSquare } from 'react-loading-indicators'
import PDFView from '../PDFview'

const statusColor = (rp) =>
    rp.status && rp.rejected ? 'orange'
    : rp.status ? '#F40B0B'
    : 'white'

export const FinanceiroRP = () => {
    const { headers, userData } = useContext(AuthContext)

    const [RPs, setRPs] = useState([null])
    const [view, setView] = useState([false])
    const [NPages, setNPages] = useState([])
    const [CPage, setCPage] = useState(0)
    const [Search, setSearch] = useState('')
    const [Filtered, setFiltered] = useState(false)
    const [Period, setPeriod] = useState(0)
    const [StartDate, setStartDate] = useState()
    const [EndDate, setEndDate] = useState()
    const [Loading, setLoading] = useState(false)
    const [Filtertype, setFiltertype] = useState('Favorecido')
    const [CFilter, setCFilter] = useState('Em aberto')
    const [Column, setColumn] = useState('count')
    const [Order, setOrder] = useState(true)
    const [RPView, setRPView] = useState()
    const [signature1, setSignature1] = useState()
    const [signature2, setSignature2] = useState()
    const [signatureContratos, setSignatureContratos] = useState()
    const [Details, setDetails] = useState(false)
    const [PDFAnexos, setPDFAnexos] = useState(false)
    const [LoadingAnimation, setLoadingAnimation] = useState(false)
    const [RPHistory, setRPHistory] = useState([])
    const [RPID, setRPID] = useState()
    const [trigger, setTrigger] = useState(false)
    const [loadingAnexos, setLoadingAnexos] = useState(false)
    const [PDFViewAnexos, setPDFViewAnexos] = useState(false)
    const [isClickingInside, setIsClickingInside] = useState(false)
    const pdfViewRef = useRef()

    useEffect(() => {
        async function historicoRP() {
            if (!RPID) return
            const res = await axiosInstance.get(`/log/${RPID}`, { headers })
            setRPHistory(res.data)
        }
        historicoRP()
    }, [view])

    useEffect(() => {
        searchrpwfilter()
        pages()
    }, [CPage, CFilter, Column, Order, Period, StartDate, EndDate])

    useEffect(() => {
        const abortController = new AbortController()
        async function fetchAnexos() {
            if (!RPID) return
            setLoadingAnexos(true)
            setRPView([])
            try {
                const res = await axiosInstance.get(`/rp/financeirorps/${RPID}`, { headers, signal: abortController.signal })
                if (res?.data) setRPView(res.data)
            } catch (err) {
                if (err.name !== 'AbortError' && err.name !== 'CanceledError') console.error(err)
            } finally {
                setLoadingAnexos(false)
            }
        }
        fetchAnexos()
        return () => abortController.abort()
    }, [RPID, trigger])

    useEffect(() => {
        if (!RPView?.length) { setPDFAnexos(false); return }
        setPDFAnexos(RPView.some(a => a.contentType === 'application/pdf'))
    }, [RPView])

    useEffect(() => {
        if (PDFViewAnexos) setIsClickingInside(false)
    }, [PDFViewAnexos])

    useEffect(() => {
        function handleClickOutside(e) {
            if (PDFViewAnexos && pdfViewRef.current && !pdfViewRef.current.contains(e.target)) {
                if (!isClickingInside) setPDFViewAnexos(false)
            }
        }
        function handleEscape(e) {
            if (e.key === 'Escape') setPDFViewAnexos(false)
        }
        document.addEventListener('click', handleClickOutside)
        document.addEventListener('keydown', handleEscape)
        return () => {
            document.removeEventListener('click', handleClickOutside)
            document.removeEventListener('keydown', handleEscape)
        }
    })

    async function getSignature1(id) {
        if (id == null) { setSignature1(null); return }
        const res = await axiosInstance.get(`/user/signature?id=${id}`, { headers, 'Content-Type': 'image/jpg', responseType: 'blob' })
        setSignature1(URL.createObjectURL(res.data))
    }

    async function getSignature2(id) {
        if (id == null) { setSignature2(null); return }
        const res = await axiosInstance.get(`/user/signature?id=${id}`, { headers, 'Content-Type': 'image/jpg', responseType: 'blob' })
        setSignature2(URL.createObjectURL(res.data))
    }

    async function getSignatureContratos(id) {
        if (id == null) { setSignatureContratos(null); return }
        const res = await axiosInstance.get(`/user/signature?id=${id}`, { headers, 'Content-Type': 'image/jpg', responseType: 'blob' })
        setSignatureContratos(URL.createObjectURL(res.data))
    }

    async function loadSignaturesAndOpen(index, sig1Id, sig2Id, sigContratosId) {
        await Promise.all([getSignature1(sig1Id), getSignature2(sig2Id), getSignatureContratos(sigContratosId)])
        viewpdf(index)
    }

    async function searchrpwfilter() {
        setView([false])
        try {
            setLoading(true)
            const page = Filtered ? CPage : 0
            const res = await axiosInstance.get(
                `/rp/financeirorps?filterType=${Filtertype}&filter=${Search.toUpperCase()}&page=${page}&days=${Period}&startDate=${StartDate}&endDate=${EndDate}&department=COMPRAS&role=${userData.role}&sortColumn=${Column}&order=${Order}&status=${CFilter}`,
                { headers }
            )
            setRPs(res.data)
            setFiltered(true)
        } catch (e) {
            console.error(e)
        }
        setLoading(false)
    }

    function pages() {
        if (NPages.length < RPs?.totalPages) {
            NPages.length = 0
            for (let i = 0; i < RPs?.totalPages; i++) NPages.push(i)
        } else if (NPages.length > RPs?.totalPages) {
            NPages.length = RPs?.totalPages
        }
    }

    function viewpdf(i) {
        const pdf = [...view]
        for (const [index] of pdf.entries()) {
            if (index !== i) pdf[index] = false
        }
        pdf[i] = !pdf[i]
        setView(pdf)
    }

    function setperiod(e) {
        const map = { 'Todo o período': 0, 'Próximos 7 dias': 7, 'Próximos 15 dias': 15, 'Próximos 30 dias': 30, 'Período informado': 4 }
        setPeriod(map[e] ?? 0)
    }

    function setInformedDate(e) {
        if (!e.target.value) {
            if (e.target.id === 'startdaterp') setStartDate(undefined)
            else setEndDate(undefined)
            return
        }
        const [year, month, day] = e.target.value.split('-')
        if (!year || !month || !day) return
        const str = `${day}/${month}/${year}`
        if (e.target.id === 'startdaterp') setStartDate(str)
        else setEndDate(str)
    }

    function setFilterandSearch(e) {
        setCFilter(e)
    }

    function sortColumn(e) {
        if (Column !== e) { setColumn(e); setOrder(true) }
        else setOrder(o => !o)
    }

    function showDetails() {
        setDetails(d => !d)
    }

    function handleClickDialog() {
        setPDFViewAnexos(prev => !prev)
        setIsClickingInside(true)
    }

    function openDialogDevolucao() {
        document.getElementById('devolucaoDialog').showModal()
    }

    function closeModal() {
        document.getElementById('devolucaoDialog').close()
    }

    async function confirmRP(id) {
        const today = new Date()
        const fd = new FormData()
        fd.append('id', new Blob([id], { type: 'application/json' }))
        fd.append('status', new Blob(['Recebido'], { type: 'application/json' }))
        fd.append('date', new Blob([today], { type: 'application/json' }))
        fd.append('user', new Blob([userData.name], { type: 'application/json' }))
        await axiosInstance.patch('/rp/financeirorps', fd, { headers })
        searchrpwfilter()
    }

    async function rejectRP(e, id) {
        e.preventDefault()
        if (window.confirm(`Deseja devolver a RP ${id}?`)) {
            const fd = new FormData()
            fd.append('reason', document.getElementById('dialog_reason').value)
            fd.append('department', document.getElementById('dialog_select_department').value)
            await axiosInstance.patch(`/rp/reject/financeiro/${id}`, fd, { headers })
        }
        document.getElementById('devolucaoDialog').close()
        setTrigger(t => !t)
    }

    function base64ToArrayBuffer(base64, fileName, contentType) {
        const binary = window.atob(base64)
        const bytes = new Uint8Array(binary.length)
        for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i)
        const blob = new Blob([bytes], { type: contentType })
        const link = document.createElement('a')
        link.href = URL.createObjectURL(blob)
        link.download = fileName
        link.click()
    }

    return (
        <div style={{ pointerEvents: LoadingAnimation ? 'none' : 'auto' }}>
            <div style={{ pointerEvents: PDFViewAnexos ? 'none' : 'auto' }} className={LoadingAnimation || PDFViewAnexos ? 'main_div_rp_loading' : 'main_div_rp'}>
                <Head title="Controle de RPs - Financeiro" />

                <div className='main_filter_div'>
                    <div className='main_filter_div_search_div'>
                        <label className='label_white'>Pesquisar por filtro</label>
                    </div>
                    <div className='main_filter_div_form'>
                        <form className='main_filter_div_form_inner' onSubmit={(e) => { e.preventDefault(); searchrpwfilter() }}>
                            <div>
                                <select className='RP_selection_filter' onChange={(e) => setFiltertype(e.target.value)}>
                                    <option>Favorecido</option>
                                    <option>Numero da RP</option>
                                    <option>Centro de custos</option>
                                    <option>Projeto</option>
                                    <option>Rubrica</option>
                                    <option>Classe Financeira</option>
                                    <option>Feito por</option>
                                    <option>Nota fiscal</option>
                                </select>
                            </div>
                            <input type='text' className='search_input' placeholder='Pesquisar...' onChange={(e) => { setSearch(e.target.value); setFiltered(false) }} />
                            <button type='submit' className='search_button'><AiOutlineSearch /></button>
                        </form>
                        <div className='div_periodo'>
                            <select className='RP_date_filter' onChange={(e) => setperiod(e.target.value)}>
                                <option>Todo o período</option>
                                <option>Próximos 7 dias</option>
                                <option>Próximos 15 dias</option>
                                <option>Próximos 30 dias</option>
                                <option>Período informado</option>
                            </select>
                            <Tooltip placement='right' title='A data do período corresponde a data de vencimento para o pagamento da RP' enterDelay={50} leaveDelay={50}>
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
                            <option>Em aberto</option>
                            <option>Recebido</option>
                        </select>
                    </div>
                </div>

                <div className='div_main_columns'>
                    <div className='div_columns'>
                        <div className='div_column rp_acc_id' style={{ cursor: 'pointer' }} onClick={() => sortColumn('count')}>NÚMERO{Column === 'count' ? (Order ? <IoMdArrowDropdown /> : <IoMdArrowDropup />) : null}</div>
                        <div className='div_column rp_acc_nf' style={{ cursor: 'pointer' }} onClick={() => sortColumn('notafiscal')}>NOTA FISCAL{Column === 'notafiscal' ? (Order ? <IoMdArrowDropdown /> : <IoMdArrowDropup />) : null}</div>
                        <div className='div_column rp_acc_date' style={{ cursor: 'pointer' }} onClick={() => sortColumn('datapagamento')}>DATA PAG.{Column === 'datapagamento' ? (Order ? <IoMdArrowDropdown /> : <IoMdArrowDropup />) : null}</div>
                        <div className='div_column rp_acc_fav' style={{ cursor: 'pointer' }} onClick={() => sortColumn('favorecido')}>FAVORECIDO{Column === 'favorecido' ? (Order ? <IoMdArrowDropdown /> : <IoMdArrowDropup />) : null}</div>
                        <div className='div_column rp_acc_proj' style={{ cursor: 'pointer' }} onClick={() => sortColumn('projeto')}>PROJETO{Column === 'projeto' ? (Order ? <IoMdArrowDropdown /> : <IoMdArrowDropup />) : null}</div>
                        <div className='div_column rp_acc_cc' style={{ cursor: 'pointer' }} onClick={() => sortColumn('centrodecustos')}>C. CUSTO{Column === 'centrodecustos' ? (Order ? <IoMdArrowDropdown /> : <IoMdArrowDropup />) : null}</div>
                        <div className='div_column rp_acc_val' style={{ cursor: 'pointer' }} onClick={() => sortColumn('total')}>VALOR{Column === 'total' ? (Order ? <IoMdArrowDropdown /> : <IoMdArrowDropup />) : null}</div>
                    </div>

                    {Loading
                        ? <div className='div_main_info_columns'><label className='div_info_columns_loading_label'>Carregando...</label></div>
                        : RPs?.content?.map((rp, index) => {
                            const color = statusColor(rp)
                            return (
                                <div className='rp_acc_item' key={index}>
                                    <div
                                        className={`rp_acc_header${view[index] ? ' open' : ''}`}
                                        style={{ borderLeftColor: color }}
                                        onClick={() => { setRPID(rp.id); loadSignaturesAndOpen(index, rp.rp_signature1, rp.rp_signature2, rp.rp_signature_contratos) }}
                                    >
                                        <span className='rp_acc_arrow'>{view[index] ? '▼' : '▶'}</span>
                                        <div className='rp_acc_summary' style={{ color }}>
                                            <Tooltip title={rp.id} placement='top-start'><span className='rp_acc_field rp_acc_id'>{rp.id}</span></Tooltip>
                                            <Tooltip title={rp.notafiscal} placement='top-start'>
                                                <span className='rp_acc_field rp_acc_nf'>{rp.notafiscal}{rp.parcela ? ` (${rp.parcela})` : ''}</span>
                                            </Tooltip>
                                            <Tooltip title={rp.datapagamento} placement='top-start'><span className='rp_acc_field rp_acc_date'>{rp.datapagamento}</span></Tooltip>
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
                                                <RPpdf assinatura1={signature1} assinatura2={signature2} assinaturaContratos={signatureContratos} rpaprovacaoOrcamento='/assets/carimboOrcamento.png' rplancamentocompras={rp.lancamentoCompras} rpdepartment={rp.department} documento={rp.documento} dataemissao={rp.dataemissao} datapagamento={rp.datapagamento} favorecido={rp.favorecido} centrodecustos={rp.centrodecustos?.name} debprojeto={rp.projeto?.name} rporcamento={rp.orcamento} rprubrica={rp.rubrica?.code + ' - ' + rp.rubrica?.name} rpclassefinanceira={rp.classefinanceira?.code + ' - ' + rp.classefinanceira?.name} rpitems={rp.rpitems} rpdesc={rp.desc} rptotal={rp.total} rppag={rp.pagamento} rpanexo={rp.anexo} rpanexos={RPView} rpbancon={rp.banco_n} rpbanconome={rp.banco_nome} rpagencian={rp.agencia_n} rpagencianome={rp.agencia_nome} rpccn={rp.cc_n} rpid={rp.id} rpclassificacao={rp.classificacao} rprateiocc={rp.rateioCentrosDeCusto} rpstatus={rp.status} contaprovisao={rp.contaprovisao} contaexecucao={rp.contaexecucao} />
                                            </PDFViewer>

                                            <div onClick={openDialogDevolucao} className='devolver_icon'>
                                                <IoMdArrowRoundBack size={18} />
                                                <label>Devolução</label>
                                            </div>

                                            <dialog id='devolucaoDialog' className='dialog_modal'>
                                                <div className='dialog_modal_div'>
                                                    <div className='div_backarrow'>
                                                        <button onClick={closeModal} className='dialog_modal_div_button'><IoMdArrowBack className='dialog_backarrow' size={20} /></button>
                                                    </div>
                                                    <div className='div_reject'>
                                                        <form className='div_reject_form' onSubmit={(e) => rejectRP(e, rp.id)}>
                                                            <div>
                                                                <label style={{ fontSize: '14px', marginRight: '5px' }}>Setor para devolução:</label>
                                                                <select id='dialog_select_department'>
                                                                    <option>{rp.department}</option>
                                                                    <option>ORCAMENTO</option>
                                                                </select>
                                                            </div>
                                                            <div className='div_reject_desc'>
                                                                <div className='div_reject_desc_label'>
                                                                    <label className='label_reject_desc'>Descreva o motivo da devolução:</label>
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

                                            <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
                                                <label className='label_datacriacao'>{rp.datacriacao}</label>
                                                {Details
                                                    ? <AiFillMinusSquare style={{ color: 'white', marginTop: '5px' }} onClick={showDetails} />
                                                    : <AiFillPlusSquare style={{ color: 'white', marginTop: '5px' }} onClick={showDetails} />
                                                }
                                                <div className='div_downloadpdf'>
                                                    <PDFDownload id={rp.id} assinatura1={signature1} assinatura2={signature2} assinaturaContratos={signatureContratos} rpaprovacaoOrcamento={rp.aprovacaoOrcamento ? '/assets/carimboOrcamento.png' : null} rplancamentocompras={rp.lancamentoCompras} rpdepartment={rp.department} documento={rp.documento} dataemissao={rp.dataemissao} datapagamento={rp.datapagamento} favorecido={rp.favorecido} centrodecustos={rp.centrodecustos?.name} debprojeto={rp.projeto?.name} rporcamento={rp.orcamento} rprubrica={rp.rubrica?.code + ' - ' + rp.rubrica?.name} rpclassefinanceira={rp.classefinanceira?.code + ' - ' + rp.classefinanceira?.name} rpitems={rp.rpitems} rpdesc={rp.desc} rptotal={rp.total} rppag={rp.pagamento} rpanexo={rp.anexo} rpanexos={RPView} rpbancon={rp.banco_n} rpbanconome={rp.banco_nome} rpagencian={rp.agencia_n} rpagencianome={rp.agencia_nome} rpccn={rp.cc_n} rpid={rp.id} rpclassificacao={rp.classificacao} rprateiocc={rp.rateioCentrosDeCusto} rpstatus={rp.status} contaprovisao={rp.contaprovisao} contaexecucao={rp.contaexecucao} onDownloadComplete={() => confirmRP(rp.id)} />
                                                </div>
                                            </div>

                                            {Details && (
                                                RPHistory.length > 0
                                                    ? RPHistory.filter(h => h.action !== 'Criação de RP' && h.action !== 'Erro ao criar RP').map((h, i) => (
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
                                                        </div>
                                                    ))
                                                    : <div className='div_main_anexos_files'><label style={{ color: 'white' }}>Carregando anexos...</label></div>
                                                }
                                            </div>
                                        </div>
                                    )}
                                </div>
                            )
                        })}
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
                        pageCount={NPages.length === 0 ? 1 : NPages.length}
                        onPageChange={(e) => { setCPage(e.selected); viewpdf(null) }}
                    />
                </div>
            </div>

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
