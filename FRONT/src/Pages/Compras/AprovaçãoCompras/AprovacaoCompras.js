import './AprovacaoCompras.css'
import { useContext } from 'react'
import axiosInstance from '../../../Components/Axios/axios'
import { AuthContext } from '../../../Components/Contexts/AuthContext'
import { Tooltip } from '@mui/material'
import { PDFViewer } from '@react-pdf/renderer'
import RPpdf from '../../Controle de RPs/RPpdf'
import { GiConfirmed } from 'react-icons/gi'
import { IoMdCloseCircleOutline, IoMdArrowBack, IoIosEye, IoIosEyeOff, IoIosInformationCircleOutline } from 'react-icons/io'
import { AiFillPlusSquare, AiFillMinusSquare } from 'react-icons/ai'
import Head from '../../../Components/Head'
import { getStageLabel } from '../../../Components/Utils/rpStageLabel'
import PDFDownload from '../../Controle de RPs/PDFDownload'
import { FourSquare } from 'react-loading-indicators'
import PDFView from '../../Controle de RPs/PDFview'
import { useApprovalPage } from '../../../Components/Hooks/useApprovalPage'

const statusColor = (rp) =>
    rp.status && rp.rejected ? 'orange'
    : rp.status ? '#F40B0B'
    : 'white'

export const AprovacaoCompras = () => {
    const { headers, userData } = useContext(AuthContext)

    const {
        signature1, signature2,
        RPs, RPView, view, Loading, Details, PDFAnexos, PDFViewAnexos,
        LoadingAnimation, loadingAnexos, RPID, setRPID, RPHistory, pdfViewRef,
        viewpdf, base64ToArrayBuffer, loadSignaturesAndOpen, getAllRP,
        aprovarRP, openModal, closeModal, rejectRP, showDetails, handleClickDialog,
    } = useApprovalPage('/rp/compras/aprovacao', '/rp/compras/approve',
        userData.project !== 'MATRIZ' ? '/rp/reject/projeto' : '/rp/reject/matriz')

    const canApprove = userData.role === 'COORDENADOR COMPRAS' || userData.role === 'GERENCIA PROJETO'

    async function lancamentoCompras(id) {
        if (!window.confirm(`Deseja inserir o carimbo do compras nesta RP? (${id})`)) {
            window.alert('Cancelado')
            return
        }
        await axiosInstance.patch(`/rp/compras/lancamento/${id}`, {}, { headers })
        window.alert(`RP ${id} indicada como lançada`)
        getAllRP()
    }

    return (
        <div style={{ pointerEvents: LoadingAnimation ? 'none' : 'auto' }}>
            <Head title="Aprovação de RPs - Compras" />
            <div
                className={LoadingAnimation || PDFViewAnexos ? 'main_div_rp_loading' : 'main_div_rp'}
                style={{ pointerEvents: PDFViewAnexos ? 'none' : 'auto' }}
            >
                <div className='div_main_columns'>
                    <div className='div_columns'>
                        <div className='div_column rp_acc_id'>NÚMERO</div>
                        <div className='div_column rp_acc_nf'>NOTA FISCAL</div>
                        <div className='div_column rp_acc_date'>DATA PAG.</div>
                        <div className='div_column rp_acc_fav'>FAVORECIDO</div>
                        <div className='div_column rp_acc_proj'>PROJETO</div>
                        <div className='div_column rp_acc_val'>VALOR</div>
                    </div>

                    {Loading
                        ? <div className='div_main_info_columns'><label className='div_info_columns_loading_label'>Carregando...</label></div>
                        : RPs?.map((rp, index) => {
                            const color = statusColor(rp)
                            return (
                                <div className='rp_acc_item' key={index}>
                                    <div
                                        className={`rp_acc_header${view[index] ? ' open' : ''}`}
                                        style={{ borderLeftColor: color }}
                                        onClick={() => { setRPID(rp.id); loadSignaturesAndOpen(index, rp.rp_signature1, rp.rp_signature2) }}
                                    >
                                        <span className='rp_acc_arrow'>{view[index] ? '▼' : '▶'}</span>
                                        <div className='rp_acc_summary' style={{ color }}>
                                            <Tooltip title={rp.id} placement='top-start'><span className='rp_acc_field rp_acc_id'>{rp.id}</span></Tooltip>
                                            <Tooltip title={rp.notafiscal} placement='top-start'><span className='rp_acc_field rp_acc_nf'>{rp.notafiscal}</span></Tooltip>
                                            <Tooltip title={rp.datapagamento} placement='top-start'><span className='rp_acc_field rp_acc_date'>{rp.datapagamento}</span></Tooltip>
                                            <Tooltip title={rp.favorecido} placement='top-start'><span className='rp_acc_field rp_acc_fav'>{rp.favorecido || 'SEM FAVORECIDO'}</span></Tooltip>
                                            <Tooltip title={rp.projeto?.name} placement='top-start'><span className='rp_acc_field rp_acc_proj'>{rp.projeto?.name}</span></Tooltip>
                                            <Tooltip title={rp.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })} placement='top-start'><span className='rp_acc_field rp_acc_val'>{rp.total.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span></Tooltip>
                                        </div>
                                        <div className='rp_acc_actions' onClick={e => e.stopPropagation()}>
                                            <Tooltip placement='top-start' title={getStageLabel(rp)} componentsProps={{ tooltip: { sx: { textAlign: 'left' } } }}>
                                                <span className='rp_acc_action_btn'><IoIosInformationCircleOutline size={15} style={{ color: 'lightblue' }} /></span>
                                            </Tooltip>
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
                                                RPHistory.length > 0
                                                    ? RPHistory.filter(h => h.action !== 'Criação de RP' && h.action !== 'Erro ao criar RP')
                                                        .map((h, i) => <label key={i} className='label_datacriacao'>{`${h.action} em ${h.time} por ${h.userName}`}</label>)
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

                                            {!rp.lancamentoCompras && (
                                                <input type='button' value='Lançamento Compras' onClick={() => lancamentoCompras(rp.id)} />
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
                                                    : <div className='div_main_anexos_files'><label style={{ color: 'white' }}>Carregando anexos...</label></div>}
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

                                            {canApprove && (
                                                <div className='approval_actions'>
                                                    <div className='confirm_icon' onClick={() => aprovarRP(rp.id)}>
                                                        <GiConfirmed size={18} />
                                                        <label>Aprovar</label>
                                                    </div>
                                                    <div className='reject_icon' onClick={openModal}>
                                                        <IoMdCloseCircleOutline size={20} />
                                                        <label>Rejeitar</label>
                                                    </div>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )
                        })}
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
