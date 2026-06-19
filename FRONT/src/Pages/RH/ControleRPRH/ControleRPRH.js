import './ControleRPRH.css'
import { useContext } from 'react'
import { AuthContext } from '../../../Components/Contexts/AuthContext'
import Head from '../../../Components/Head'
import RPpdf from '../../Controle de RPs/RPpdf'
import { PDFViewer } from '@react-pdf/renderer'
import PDFDownload from '../../Controle de RPs/PDFDownload'
import PDFView from '../../Controle de RPs/PDFview'
import { AiOutlineSearch, AiFillPlusSquare, AiFillMinusSquare } from 'react-icons/ai'
import { FaPencilAlt } from 'react-icons/fa'
import { Link } from 'react-router-dom'
import {
    IoIosArrowBack, IoIosEye, IoIosEyeOff, IoIosArrowForward,
    IoIosInformationCircleOutline, IoIosSave, IoMdArrowDropdown, IoMdArrowDropup, IoMdArrowBack
} from 'react-icons/io'
import { MdBlock } from 'react-icons/md'
import ReactPaginate from 'react-paginate'
import { Tooltip } from '@mui/material'
import { getStageLabel } from '../../../Components/Utils/rpStageLabel'
import { FourSquare } from 'react-loading-indicators'
import { useControlePage } from '../../../Components/Hooks/useControlePage'

const statusColor = (rp) =>
    rp.status && rp.rejected ? 'orange'
    : rp.status ? '#F40B0B'
    : 'white'

export const ControleRPRH = () => {
    const { userData } = useContext(AuthContext)

    const {
        RPs, NPages, CPage, setCPage,
        Search, setSearch, setFiltered, setFiltertype,
        Period, Column, Order,
        view, Loading, loadingAnexos,
        RPView, PDFAnexos, PDFViewAnexos, LoadingAnimation,
        RPID, setRPID, pdfViewRef,
        signature1, signature2, signatureContratos,
        Details, editRP,
        LoadingDoc, currentCenc, currentRubrica, currentClasseFinanceira,
        selectedRubrica, selectedCFinanceira, SelectedCenC,
        Projetos, Favorecidos,
        searchrpwfilter, pages, viewpdf,
        getSignature1, getSignature2, getSignatureContratos,
        sortColumn, setperiod, setInformedDate, setFilterandSearch,
        base64ToArrayBuffer, cancelRP, saveModel, signRP,
        addFiles, deleteAnexo,
        rejectRP, openRejectModal, closeRejectModal,
        showDetails, handleClickDialog,
        rpEditOpen, editDataRP, onFavorecidoChange,
        editRPProject, editRPCentrodeCustos, editRPRubrica, editRPClasseFinanceira,
        editDataRPItems, sendEditRP,
    } = useControlePage('RH', null)

    return (
        <div style={{ pointerEvents: LoadingAnimation ? 'none' : 'auto' }}>
            <div style={{ pointerEvents: PDFViewAnexos ? 'none' : 'auto' }} className={LoadingAnimation || PDFViewAnexos ? 'main_div_rp_loading' : 'main_div_rp'}>
                <Head title="Controle de RPs" />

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
                            <option>Assinatura pendente</option>
                            <option>Aprovado</option>
                        </select>
                    </div>
                </div>

                <div className='div_main_columns'>
                    <div className='div_columns'>
                        <div className='div_column rp_acc_id'><label id='count' onClick={(e) => sortColumn(e.target.id)}>NÚMERO</label>{Column === 'count' ? (Order ? <IoMdArrowDropdown /> : <IoMdArrowDropup />) : null}</div>
                        <div className='div_column rp_acc_date'><label id='datapagamento' onClick={(e) => sortColumn(e.target.id)}>DATA PAG.</label>{Column === 'datapagamento' ? (Order ? <IoMdArrowDropdown /> : <IoMdArrowDropup />) : null}</div>
                        <div className='div_column rp_acc_nf'><label id='notafiscal' onClick={(e) => sortColumn(e.target.id)}>NOTA FISCAL</label>{Column === 'notafiscal' ? (Order ? <IoMdArrowDropdown /> : <IoMdArrowDropup />) : null}</div>
                        <div className='div_column rp_acc_fav'><label id='favorecido' onClick={(e) => sortColumn(e.target.id)}>FAVORECIDO</label>{Column === 'favorecido' ? (Order ? <IoMdArrowDropdown /> : <IoMdArrowDropup />) : null}</div>
                        <div className='div_column rp_acc_proj'><label id='projeto' onClick={(e) => sortColumn(e.target.id)}>PROJETO</label>{Column === 'projeto' ? (Order ? <IoMdArrowDropdown /> : <IoMdArrowDropup />) : null}</div>
                        <div className='div_column rp_acc_cc'><label id='centrodecustos' onClick={(e) => sortColumn(e.target.id)}>C. CUSTO</label>{Column === 'centrodecustos' ? (Order ? <IoMdArrowDropdown /> : <IoMdArrowDropup />) : null}</div>
                        <div className='div_column rp_acc_val'><label id='total' onClick={(e) => sortColumn(e.target.id)}>VALOR</label>{Column === 'total' ? (Order ? <IoMdArrowDropdown /> : <IoMdArrowDropup />) : null}</div>
                        <div className='rp_acc_actions' style={{ visibility: 'hidden', pointerEvents: 'none' }}>
                            <span className='rp_acc_action_btn' /><span className='rp_acc_action_btn' /><span className='rp_acc_action_btn' /><span className='rp_acc_action_btn' />
                        </div>
                    </div>

                    {Loading
                        ? <div className='div_main_info_columns'><label className='div_info_columns_loading_label'>Carregando...</label></div>
                        : RPs?.content?.map((rp, index) => {
                            if (rp.department !== 'RH') return null
                            const color = statusColor(rp)
                            return (
                                <div className='rp_acc_item' key={index}>
                                    <div
                                        className={`rp_acc_header${view[index] ? ' open' : ''}`}
                                        style={{ borderLeftColor: color }}
                                        onClick={async () => { setRPID(rp.id); await getSignature1(rp.rp_signature1); await getSignature2(rp.rp_signature2); await getSignatureContratos(rp.rp_signature_contratos); viewpdf(index) }}
                                    >
                                        <span className='rp_acc_arrow'>{view[index] ? '▼' : '▶'}</span>
                                        <div className='rp_acc_summary' style={{ color }}>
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
                                            <Tooltip placement='top' title={getStageLabel(rp)} componentsProps={{ tooltip: { sx: { textAlign: 'left' } } }}>
                                                <span className='rp_acc_action_btn'><IoIosInformationCircleOutline size={15} style={{ color: 'lightblue' }} /></span>
                                            </Tooltip>
                                            <Tooltip placement='top' title='Cancelar'>
                                                <span className='rp_acc_action_btn danger' style={{ visibility: !rp.status ? 'visible' : 'hidden' }} onClick={() => cancelRP(rp.id)}><MdBlock size={15} /></span>
                                            </Tooltip>
                                            <Tooltip placement='top' title='Salvar modelo'>
                                                <span className='rp_acc_action_btn warning' onClick={() => saveModel(rp.id)}><IoIosSave size={15} /></span>
                                            </Tooltip>
                                            <Tooltip placement='top' title='Editar'>
                                                <span className='rp_acc_action_btn' style={{ visibility: !rp.rp_signature1 ? 'visible' : 'hidden' }} onClick={() => rpEditOpen(rp.id)}><FaPencilAlt size={13} /></span>
                                            </Tooltip>
                                        </div>
                                    </div>

                                    {view[index] && (
                                        <div className='rp_acc_body div_pdfview_info rp_body_layout'>
                                            <PDFViewer style={{ height: '80vh', width: '100%' }}>
                                                <RPpdf
                                                    assinatura1={signature1} assinatura2={signature2} assinaturaContratos={signatureContratos}
                                                    rpaprovacaoOrcamento={rp.aprovacaoOrcamento ? '/assets/carimboOrcamento.png' : null}
                                                    rplancamentocompras={rp.lancamentoCompras} rpdepartment={rp.department}
                                                    documento={rp.documento} dataemissao={rp.dataemissao} datapagamento={rp.datapagamento}
                                                    favorecido={rp.favorecido} centrodecustos={rp.centrodecustos?.name} debprojeto={rp.projeto?.name}
                                                    rporcamento={rp.orcamento} rprubrica={`${rp.rubrica?.code} - ${rp.rubrica?.name}`}
                                                    rpclassefinanceira={`${rp.classefinanceira?.code} - ${rp.classefinanceira?.name}`}
                                                    rpitems={rp.rpitems} rpdesc={rp.desc} rptotal={rp.total} rppag={rp.pagamento}
                                                    rpanexo={rp.anexo} rpanexos={RPView} rpbancon={rp.banco_n} rpbanconome={rp.banco_nome}
                                                    rpagencian={rp.agencia_n} rpagencianome={rp.agencia_nome} rpccn={rp.cc_n}
                                                    rpid={rp.id} rpclassificacao={rp.classificacao} rprateiocc={rp.rateioCentrosDeCusto} rpstatus={rp.status}
                                                    contaprovisao={rp.contaprovisao} contaexecucao={rp.contaexecucao}
                                                />
                                            </PDFViewer>

                                            <div style={{ display: 'flex', flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: '10px' }}>
                                                <label className='label_datacriacao'>{rp.datacriacao}</label>
                                                {Details
                                                    ? <AiFillMinusSquare style={{ color: 'white', marginTop: '5px' }} onClick={showDetails} />
                                                    : <AiFillPlusSquare style={{ color: 'white', marginTop: '5px' }} onClick={showDetails} />}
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

                                            <div className='div_downloadpdf'>
                                                <PDFDownload
                                                    assinatura1={signature1} assinatura2={signature2} assinaturaContratos={signatureContratos}
                                                    rpaprovacaoOrcamento={rp.aprovacaoOrcamento ? '/assets/carimboOrcamento.png' : null}
                                                    rplancamentocompras={rp.lancamentoCompras} rpdepartment={rp.department}
                                                    documento={rp.documento} dataemissao={rp.dataemissao} datapagamento={rp.datapagamento}
                                                    favorecido={rp.favorecido} centrodecustos={rp.centrodecustos?.name} debprojeto={rp.projeto?.name}
                                                    rporcamento={rp.orcamento} rprubrica={`${rp.rubrica?.code} - ${rp.rubrica?.name}`}
                                                    rpclassefinanceira={`${rp.classefinanceira?.code} - ${rp.classefinanceira?.name}`}
                                                    rpitems={rp.rpitems} rpdesc={rp.desc} rptotal={rp.total} rppag={rp.pagamento}
                                                    rpanexo={rp.anexo} rpanexos={RPView} rpbancon={rp.banco_n} rpbanconome={rp.banco_nome}
                                                    rpagencian={rp.agencia_n} rpagencianome={rp.agencia_nome} rpccn={rp.cc_n}
                                                    rpid={rp.id} rpclassificacao={rp.classificacao} rprateiocc={rp.rateioCentrosDeCusto} rpstatus={rp.status}
                                                    contaprovisao={rp.contaprovisao} contaexecucao={rp.contaexecucao}
                                                />
                                            </div>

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

                                            {((userData.role === 'GERENCIA' && rp.rp_signature1 == null) || (userData.role === 'CONTROLADORIA' && rp.rp_signature2 == null)) && (
                                                <input className='reject_rp' type='button' value='Solicitar alterações' onClick={openRejectModal} />
                                            )}
                                            {userData.role === 'GERENCIA' && rp.rp_signature1 == null && !rp.status && (
                                                <input className='input_signature_gerencia' value='Assinatura - Gerência' type='button' onClick={() => signRP(rp.id, true)} />
                                            )}
                                            {userData.role === 'CONTROLADORIA' && rp.rp_signature2 == null && !rp.status && (
                                                <input className='input_signature_controladoria' value='Assinatura - Controladoria' type='button' onClick={() => signRP(rp.id, false)} />
                                            )}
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
                        forcePage={CPage}
                        pageCount={NPages.length === 0 ? 1 : NPages.length}
                        onPageChange={(e) => { setCPage(e.selected); viewpdf(null) }}
                    />
                </div>

                <Link to='/rp'><div className='redirect_rps'><IoIosArrowBack size='40px' /></div></Link>
                <Link to='/modelorp'><div className='redirect_rpsforward'><IoIosArrowForward size='40px' /></div></Link>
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

            <dialog className='modal_editrp' id='rpedit'>
                <label>{editRP?.id}</label>
                <form onSubmit={(e) => sendEditRP(e, editRP?.id)} id='rpedit_form' className='modal_editrp_main_form'>
                    <div className='modal_editrp_main_div'>
                        <div className='modal_editrp_rp'>
                            <label className='modal_editrp_rp_title'>Dados da RP</label>
                            <div className='div_editrp_rp_atributo'>
                                <label className='div_editrp_rp_atributo_label'>Favorecido: </label>
                                <select id='favorecido' onChange={onFavorecidoChange} key={editRP?.favorecido} className='div_editrp_rp_atributo_input'>
                                    <option hidden>{editRP?.favorecido}</option>
                                    {Favorecidos?.sort((a, b) => a.name.localeCompare(b.name)).map(fav => (
                                        <option key={fav.document} value={fav.document}>{fav.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className='div_editrp_rp_atributo'>
                                <label className='div_editrp_rp_atributo_label'>Documento do favorecido: </label>
                                {LoadingDoc
                                    ? <input readOnly id='documento' key={editRP?.documento} className='div_editrp_rp_atributo_inputdocumento' defaultValue='Carregando...' />
                                    : <input readOnly id='documento' key={editRP?.documento} className='div_editrp_rp_atributo_inputdocumento' defaultValue={editRP?.documento} />}
                            </div>
                            <div className='div_editrp_rp_atributo'>
                                <label className='div_editrp_rp_atributo_label'>Data de pagamento: </label>
                                <input id='datapagamento' onChange={editDataRP} key={editRP?.datapagamento} className='div_editrp_rp_atributo_input' defaultValue={editRP?.datapagamento} />
                            </div>
                            <div className='div_editrp_rp_atributo'>
                                <label className='div_editrp_rp_atributo_label'>Projeto: </label>
                                <select id='projeto' onChange={editRPProject} key={editRP?.projeto?.id} className='div_editrp_rp_atributo_input'>
                                    {Projetos?.sort((a, b) => a.name.localeCompare(b.name)).map(proj => (
                                        <option key={proj.id} value={proj.id}>{proj.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div className='div_editrp_rp_atributo'>
                                <label className='div_editrp_rp_atributo_label'>Centro de custos: </label>
                                <select id='centrodecustos' onChange={editRPCentrodeCustos} key={editRP?.centrodecustos?.id} className='div_editrp_rp_atributo_input' value={SelectedCenC?.id}>
                                    {currentCenc?.map(cenc => <option key={cenc.id} value={cenc.id}>{cenc.name}</option>)}
                                </select>
                            </div>
                            <div className='div_editrp_rp_atributo'>
                                <label className='div_editrp_rp_atributo_label'>Rubrica: </label>
                                <select id='rubrica' onChange={editRPRubrica} key={editRP?.rubrica?.id} className='div_editrp_rp_atributo_input' value={selectedRubrica?.id || ''}>
                                    <option value=''></option>
                                    {currentRubrica?.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                                </select>
                            </div>
                            <div className='div_editrp_rp_atributo'>
                                <label className='div_editrp_rp_atributo_label'>Classe Financeira: </label>
                                <select id='classefinanceira' onChange={editRPClasseFinanceira} key={editRP?.classefinanceira?.id} className='div_editrp_rp_atributo_input' value={selectedCFinanceira?.id || ''}>
                                    <option value=''></option>
                                    {currentClasseFinanceira?.map(cf => <option key={cf.id} value={cf.id}>{cf.name}</option>)}
                                </select>
                            </div>
                            <div className='div_editrp_rp_atributo'>
                                <label className='div_editrp_rp_atributo_label'>Descrição: </label>
                                <textarea id='desc' onChange={editDataRP} key={editRP?.desc} className='div_editrp_rp_atributo_input' defaultValue={editRP?.desc} />
                            </div>
                        </div>
                        <div className='modal_editrp_rpitems'>
                            <label className='modal_editrp_rp_title'>Itens</label>
                            <div style={{ height: '80%', overflow: 'auto' }}>
                                {editRP?.rpitems?.map((item, index) => (
                                    <div key={index} className='div_editrp_rpitems'>
                                        <div className='div_editrp_rp_atributo'>
                                            <input id='name' onChange={(e) => editDataRPItems(e, index)} className='div_editrp_rpitems_atributo_inputname' defaultValue={item.name} />
                                            <input id='valor' onChange={(e) => editDataRPItems(e, index)} className='div_editrp_rp_atributo_inputvalue' type='number' step={0.01} defaultValue={item.valor} />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className='div_editrp_form_submit'>
                        <input className='editrp_form_submit' type='submit' />
                    </div>
                </form>
            </dialog>

            <dialog id='modal_dialog' className='dialog_modal'>
                <div className='dialog_modal_div'>
                    <div className='div_backarrow'>
                        <button onClick={closeRejectModal} className='dialog_modal_div_button'><IoMdArrowBack className='dialog_backarrow' size={20} /></button>
                    </div>
                    <div className='div_reject'>
                        <form className='div_reject_form' onSubmit={(e) => rejectRP(e, RPID)}>
                            <div className='div_reject_desc'>
                                <div className='div_reject_desc_label'>
                                    <label className='label_reject_desc'>Descreva as alterações a serem feitas:</label>
                                </div>
                                <textarea id='dialog_reason' className='dialog_reason_desc' required />
                            </div>
                            <div className='dialog_reason_submit_button'>
                                <input className='reason_submit_button' type='submit' />
                            </div>
                        </form>
                    </div>
                </div>
            </dialog>
        </div>
    )
}
