import { useContext, useEffect, useRef, useState } from 'react'
import Head from '../../Components/Head'
import './ConfecRP.css'
import ReactInputMask from 'react-input-mask'
import Select from 'react-select'
import { AuthContext } from '../../Components/Contexts/AuthContext'
import { Link } from 'react-router-dom'
import { IoIosArrowForward } from 'react-icons/io'
import axiosInstance from '../../Components/Axios/axios'
import { isMobile } from 'react-device-detect'
import axios from 'axios'
import { FourSquare } from 'react-loading-indicators'
import { MdBlock } from 'react-icons/md'
import { Tooltip } from '@mui/material'

export const ConfecRP = () => {


    const { headers, userData } = useContext(AuthContext)
    const [reg, setreg] = useState(true)
    const [Loadingdoc, setLoadingdoc] = useState(true)
    const [doc, setdoc] = useState("cpf")
    const [payment, setpayment] = useState("DINHEIRO")
    const [favorecido, setFavorecido] = useState({
        document: String,
        name: String
    })

    const [RP, setRP] = useState({
        dataemissao: "",
        projeto: {},
        centrodecustos: {},
        rubrica: null,
        classefinanceira: null,
        datapagamento: "",
        contrato: false,
        classificacao: "",
        favorecido: "",
        documento: "",
        desc: "",
        orcamento: "",
        pix: "",
        notafiscal: Int16Array,
        credito_agencia_n: "",
        credito_agencia_nome: "",
        credito_banco_n: "",
        credito_banco_nome: "",
        credito_cc_n: "",
    })

    const [rubricalist, setRubricalist] = useState([])

    const [cfinanceiralist, setCfinanceiralist] = useState([])

    const [currentRubrica, setCurrentRubrica] = useState([])

    const [currentdocument, setcurrentdocument] = useState("")

    const [favorecidoslist, setFavorecidoslist] = useState([])

    const [itens, setItens] = useState([])

    const [valortotal, setValortotal] = useState(0)

    const [provisao, setProvisao] = useState(false)

    const [classificacaolist, setClassificaolist] = useState([])

    const [projetolist, setProjetolist] = useState([]);

    const [Centrodecustolist, setCentrodecustolist] = useState([]);

    const [orçamentos, setOrçamentos] = useState([])

    const [orçamento, setOrçamento] = useState()

    const [LoadingAnimation, setLoadingAnimation] = useState(false)

    const [trigger, setTrigger] = useState(false)

    const selectRef = useRef(null);

    const [NFexist, setNFexist] = useState(false)

    const [tooltipOpen, setTooltipOpen] = useState(false)

    const [competencia, setCompetencia] = useState()

    const [setor, setSetor] = useState(null)
    const [rateioCC, setRateioCC] = useState([])

    useEffect(() => {
        async function Requests() {
            if (process.env.REACT_APP_ORCAMENTOS_URL) {
                axios.get(process.env.REACT_APP_ORCAMENTOS_URL).then((res) => setOrçamentos(res.data))
            }
            axiosInstance.get("/rp/favorecidos", { headers: headers }).then((res) => setFavorecidoslist(res.data))
            axiosInstance.get("/cenc", { headers: headers }).then((res) => setCentrodecustolist(res.data))
            axiosInstance.get("/projects", { headers: headers }).then((res) => setProjetolist(res.data))
            axiosInstance.get("/classificacao", { headers: headers }).then((res) => setClassificaolist(res.data))
            currentDate()
        }

        Requests()
    }, [trigger])

    useEffect(() => {
        const cItens = [...itens]
        if (cItens.length == 0) {
            setValortotal(0)
        } else {
            totalvalue()
        }
    }, [itens.length])

    useEffect(() => {
        formapagamento()
        if (payment == "PIX") {
            let pix = document.getElementById("pix").value
            RP["pix"] = pix
        } else if (payment == "CRÉDITO EM C/C") {
            RP["credito_agencia_n"] = document.getElementById("credito_agencia_n").value
            RP["credito_agencia_nome"] = document.getElementById("credito_agencia_nome").value
            RP["credito_banco_n"] = document.getElementById("credito_banco_n").value
            RP["credito_banco_nome"] = document.getElementById("credito_banco_nome").value
            RP["credito_cc_n"] = document.getElementById("credito_cc_n").value
        }
        if (currentdocument != "") {
            RP["documento"] = currentdocument?.document
            RP["favorecido"] = currentdocument?.name
        }
    }, [currentdocument, formapagamento, payment])

    const customOption = {
        option: (provided, state) => {
            if (state.isFocused && state.data.saldo <= 0) {
                return {
                    ...provided,
                    backgroundColor: 'red',
                    color: 'black',
                };
            }
            if (state.data.saldo <= 0) {
                return {
                    ...provided,
                    backgroundColor: '#FF7F7F',
                    color: 'black',
                };
            }
            return provided;
        }
    }

    const Additem = () => {
        const add = [...itens, { name: "" }]
        setItens(add)
    }

    const delItem = () => {
        const Item = [...itens]
        Item.splice(Item.length - 1, 1)
        setItens(Item)
        totalvalue()
    }

    const saveItem = (e, i) => {
        const item = [...itens]
        if (e.target.id == "valor") {
            item[i][e.target.id] = parseFloat(e.target.value)
        } else {
            item[i][e.target.id] = e.target.value
        }
        setItens(item)
    }

    function totalvalue() {
        var valor = 0
        for (const [index, value] of itens.entries()) {
            var cvalor = 0
            if (!isNaN(value.valor)) {
                cvalor = value.valor
            }
            valor += cvalor
        }
        setValortotal(parseFloat(valor))
    }

    const saveFavorecido = (e) => {
        const fav = { ...favorecido }
        fav[e.target.id] = e.target.value.toUpperCase()
        setFavorecido(fav)
    }

    async function searchDocument(e) {
        if (e === null) {
            setcurrentdocument("")
        }
        setLoadingdoc(false)
        try {
            await axiosInstance.get(`/rp/favorecidos/documento?doc=${e.document}`, { headers: headers }).then((res) => { setcurrentdocument(res.data) })
        } catch (e) {

        }
        setLoadingdoc(true)
    }

    async function sendFavorecido(e) {
        e.preventDefault()
        await axiosInstance.post("/rp/favorecidos", { document: favorecido.document, name: favorecido.name }, { headers: headers })
        setTrigger(!trigger)
    }

    const checkdocument = () => {
        if (currentdocument === "") {
            return ""
        } else {
            return currentdocument?.document
        }
    }


    function saveRP(e) {
        const rp = { ...RP }
        rp[e?.target.id] = e?.target.value
        console.log(rp)
        setRP(rp)
    }

    function formapagamento() {
        const rp = { ...RP }
        if (payment == "PIX") {
            if (currentdocument.pix != null) {
                document.getElementById("pix").defaultValue = currentdocument.pix
                rp["pix"] = currentdocument.pix
            }
        } else if (payment == "CRÉDITO EM C/C") {
            if (currentdocument.credito_banco_n != null) {
                document.getElementById("credito_banco_n").defaultValue = currentdocument.credito_banco_n
                rp["credito_banco_n"] = currentdocument.credito_banco_n
            }
            if (currentdocument.credito_banco_nome != null) {
                document.getElementById("credito_banco_nome").defaultValue = currentdocument.credito_banco_nome
                rp["credito_banco_nome"] = currentdocument.credito_banco_nome
            }
            if (currentdocument.credito_agencia_n != null) {
                document.getElementById("credito_agencia_n").defaultValue = currentdocument.credito_agencia_n
                rp["credito_agencia_n"] = currentdocument.credito_agencia_n
            }
            if (currentdocument.credito_agencia_nome != null) {
                document.getElementById("credito_agencia_nome").defaultValue = currentdocument.credito_agencia_nome
                rp["credito_agencia_nome"] = currentdocument.credito_agencia_nome
            }
            if (currentdocument.credito_cc_n != null) {
                document.getElementById("credito_cc_n").defaultValue = currentdocument.credito_cc_n
                rp["credito_cc_n"] = currentdocument.credito_cc_n
            }
        }
    }

    async function sendRP(e) {
        e.preventDefault()
        setLoadingAnimation(true)
        var fd = new FormData()
        if (!document.getElementById('files').files.length == 0) {
            var files = document.getElementById('files').files;
            for (var i = 0; i < files.length; i++) {
                fd.append("files", files[i]);
            }
        } else {
            fd.append("files", null)
        }
        fd.append('rpdto', new Blob([JSON.stringify({ entityRP: { department: setor, dataemissao: RP.dataemissao, emissaoNF: RP.emissaonf, orcamento: RP.orcamento, competencia: competencia, datapagamento: RP.datapagamento, notafiscal: RP.notafiscal, parcela: RP.parcela, contrato: RP.contrato, contaprovisao: RP.contaprovisao, projeto: RP.projeto, rubrica: RP.rubrica, classefinanceira: RP.classefinanceira, documento: RP.documento, desc: RP.desc, favorecido: RP.favorecido, centrodecustos: RP.centrodecustos, classificacao: RP.classificacao, pagamento: payment, anexo: RP.pix, agencia_n: RP.credito_agencia_n, agencia_nome: RP.credito_agencia_nome, banco_n: RP.credito_banco_n, banco_nome: RP.credito_banco_nome, cc_n: RP.credito_cc_n }, rpitems: itens, rateioIds: rateioCC.map(c => c.id) })], { type: "application/json" }))
        try {
            await axiosInstance.post("/rp", fd, { headers: headers })
            window.alert("Criado! Verifique na página de visualização de RPs")
            selectRef.current.clearValue();
            setRateioCC([])
            currentDate()
        } catch (error) {
            window.alert(error.response.data)

        } finally {
            setLoadingAnimation(false)
        }
        const rp = { ...RP }
        rp["emissaonf"] = null
        rp["notafiscal"] = null
        setRP(rp)
        setNFexist(false)
    }

    function setClassificacao(e) {
        const rp = { ...RP }
        rp["classificacao"] = e.name
        setRP(rp)
    }

    function setProjeto(e) {
        const rp = { ...RP }
        rp["projeto"] = e
        setRP(rp)
    }

    async function setRubrica(e) {
        const rp = { ...RP }
        rp["rubrica"] = e
        setRP(rp)
        await axiosInstance.get(`/rubricas/${e.id}`, { headers: headers }).then((res) => setCurrentRubrica(res.data))
        console.log(currentRubrica)
    }

    function setCFinanceira(e) {
        const rp = { ...RP }
        rp["classefinanceira"] = e
        setRP(rp)
    }

    function setCentrodecustos(e) {
        const rp = { ...RP }
        rp["centrodecustos"] = e
        setRP(rp)
        if (!e || e.name !== 'RATEIO') {
            setRateioCC([])
        } else {
            setRateioCC(RP.projeto?.centrodecustos?.filter(c => c.name !== 'RATEIO') || [])
        }
    }

    function setOrcamento(e) {
        const rp = { ...RP }
        rp["orcamento"] = e
        console.log(rp)
        setRP(rp)
    }

    function currentDate() {
        document.getElementById('dataemissao').valueAsDate = new Date()
        var data = document.getElementById('dataemissao').value
        const rp = { ...RP }
        rp["dataemissao"] = data
        setRP(rp)
    }

    function setContratoRP(e) {
        const rp = { ...RP }
        rp["contrato"] = e
        setRP(rp)
    }

    async function deleteFav(id, nome) {
        if (window.confirm(`Deseja deletar o favorecido ${nome}?`)) {
            await axiosInstance.delete(`/rp/favorecidos/deletar?id=${id}`, { headers })
            setTrigger(!trigger)
        }
    }

    const meses = [
        "Janeiro", "Fevereiro", "Março", "Abril", "Maio", "Junho",
        "Julho", "Agosto", "Setembro", "Outubro", "Novembro", "Dezembro"
    ];

    function gerarCompetencias(inicioAno = 2025, fimAno = 2030) {
        const lista = [];

        for (let ano = inicioAno; ano <= fimAno; ano++) {
            for (let mes = 0; mes < 12; mes++) {
                const label = `${meses[mes]}/${ano}`;
                lista.push({ value: label, label: label });
            }
            lista.push({ value: String(ano), label: String(ano) });
        }

        return lista;
    }

    const competencias = gerarCompetencias();

    return (
        <div style={{ pointerEvents: LoadingAnimation ? 'none' : 'auto' }}>
            <div className='main_div_confecrp' style={{ filter: LoadingAnimation ? 'blur(5px) brightness(50%)' : null }}>
                {reg ? <Head title="Requisição de Pagamento" /> : <Head title="Registro de Favorecido" />}
                <div className='div_favorecido_registrarrp'>
                    <button className='div_favorecido_registrarrp_button' onClick={() => setreg(!reg)}>
                        {reg ? "Registrar Favorecido" : "Registrar RP"}
                    </button>
                </div>
                {reg ?
                    <form onSubmit={(e) => { sendRP(e); e.target.reset(); setpayment("DINHEIRO"); setValortotal(0); setcurrentdocument(null) }}>
                        <div className='rp_card'>

                            <div className='rp_section'>
                                <span className='rp_section_title'>Dados Gerais</span>
                                <div className='rp_field_row'>
                                    {userData.department === "PROJETOS" &&
                                        <div className='rp_field'>
                                            <label className='rp_label'>Setor</label>
                                            <Select id='setor' classNamePrefix='rp' isClearable={false} isSearchable={true} required={true}
                                                options={[{ value: "ADMINISTRATIVO", label: "ADMINISTRATIVO" }, { value: "COMPRAS", label: "COMPRAS" }]}
                                                placeholder="Selecione um setor" noOptionsMessage={() => "Sem opções"}
                                                onChange={(e) => { setSetor(e.value) }} />
                                        </div>
                                    }
                                    <div className='rp_field'>
                                        <label className='rp_label'>Debitar ao projeto</label>
                                        <Select id='projeto' classNamePrefix='rp' isClearable={false} isSearchable={true} required={true}
                                            getOptionLabel={(p) => p.name} getOptionValue={(p) => p.name}
                                            options={projetolist.sort((a, b) => a.name.localeCompare(b.name))}
                                            placeholder="Selecione um projeto" noOptionsMessage={() => "Sem opções"}
                                            onChange={(e) => { setProjeto(e) }} />
                                    </div>
                                    <div className='rp_field'>
                                        <label className='rp_label'>Centro de custos</label>
                                        <Select id='centrodecustos' classNamePrefix='rp' isClearable={false} isSearchable={true} required={true}
                                            getOptionLabel={(c) => c.name} getOptionValue={(c) => c.name}
                                            options={RP.projeto?.centrodecustos?.sort((a, b) => a.name.localeCompare(b.name))}
                                            placeholder="Selecione um centro de custos" noOptionsMessage={() => "Sem opções"}
                                            onChange={(e) => { setCentrodecustos(e) }} />
                                    </div>
                                    {!isMobile &&
                                        <div className='rp_field'>
                                            <label className='rp_label'>Data de emissão</label>
                                            <input className='rp_input' id="dataemissao" required onChange={(e) => saveRP(e)} type="date" min="2000-01-01" />
                                        </div>
                                    }
                                </div>
                                {RP.centrodecustos?.name === 'RATEIO' && (
                                    <div className='rp_rateio_section'>
                                        <label className='rp_label'>Centros de custo do rateio</label>
                                        <div className='rp_rateio_checkboxes'>
                                            {RP.projeto?.centrodecustos?.filter(c => c.name !== 'RATEIO').sort((a, b) => a.name.localeCompare(b.name)).map(c => (
                                                <label key={c.id} className='rp_rateio_checkbox_label'>
                                                    <input
                                                        type='checkbox'
                                                        checked={rateioCC.some(r => r.id === c.id)}
                                                        onChange={(e) => setRateioCC(prev =>
                                                            e.target.checked ? [...prev, c] : prev.filter(r => r.id !== c.id)
                                                        )}
                                                    />
                                                    {c.name}
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                )}
                            </div>

                            <hr className='rp_divider' />

                            <div className='rp_section'>
                                <span className='rp_section_title'>Favorecido</span>
                                <div className='rp_field_row'>
                                    <div className='rp_field rp_field_wide'>
                                        <label className='rp_label'>Favorecido</label>
                                        <Select ref={selectRef} classNamePrefix='rp' placeholder="Selecione um favorecido"
                                            id='favorecido' isClearable={true} isSearchable={true}
                                            getOptionValue={(f) => f.name} getOptionLabel={(f) => f.name}
                                            options={favorecidoslist.sort((a, b) => a.name.localeCompare(b.name))}
                                            onChange={(e) => { searchDocument(e) }} />
                                    </div>
                                    <div className='rp_field'>
                                        <label className='rp_label'>CNPJ / CPF</label>
                                        {Loadingdoc
                                            ? <input id="documento" onChange={(e) => saveRP(e)} value={checkdocument()} className='rp_input rp_input_readonly' type="text" readOnly />
                                            : <input value="Aguarde..." className='rp_input rp_input_readonly' type="text" readOnly />
                                        }
                                    </div>
                                    <div className='rp_field'>
                                        <label className='rp_label'>Data de pagamento</label>
                                        <input id="datapagamento" onChange={(e) => saveRP(e)} required className='rp_input' type="date" />
                                    </div>
                                </div>
                                <div className='rp_field_row' style={{ marginTop: '12px' }}>
                                    <div className='rp_field'>
                                        <label className='rp_label'>Nota fiscal</label>
                                        <div className='rp_nf_row'>
                                            <input className='rp_input rp_input_nf' min={0} id="notafiscal"
                                                onChange={(e) => { saveRP(e); if (e.target.value) { setNFexist(true) } else { setNFexist(false) } }}
                                                type="number" step={0} />
                                            <Tooltip slotProps={{ tooltip: { sx: { textAlign: "center" } } }}
                                                arrow placement="right" open={tooltipOpen}
                                                title="Preencha somente em caso de parcelamento com o número da parcela">
                                                <input id='parcela' min={1} onFocus={() => setTooltipOpen(true)} onBlur={() => setTooltipOpen(false)}
                                                    onChange={(e) => { setTooltipOpen(false); saveRP(e) }}
                                                    className='rp_input rp_input_parcela' type="number" />
                                            </Tooltip>
                                        </div>
                                    </div>
                                    <div className='rp_field'>
                                        <label className='rp_label'>Emissão da NF</label>
                                        <input id="emissaonf" required={NFexist} onChange={(e) => { saveRP(e) }} className='rp_input' type="date" step={0} />
                                    </div>
                                    {isMobile &&
                                        <div className='rp_field'>
                                            <label className='rp_label'>Data de emissão</label>
                                            <input id="dataemissao" onChange={(e) => saveRP(e)} required className='rp_input' type="date" />
                                        </div>
                                    }
                                </div>
                            </div>

                            <hr className='rp_divider' />

                            <div className='rp_section'>
                                <span className='rp_section_title'>Classificação</span>
                                <div className='rp_field_row'>
                                    <div className='rp_field'>
                                        <label className='rp_label'>Rubrica</label>
                                        <Select classNamePrefix='rp' placeholder="Selecione uma rubrica" id='rubrica'
                                            isClearable={true} required={false} isSearchable={true}
                                            getOptionValue={(r) => r.id} getOptionLabel={(r) => r.code + ' - ' + r.name}
                                            options={RP.projeto?.rubricas?.sort((a, b) => a.code.localeCompare(b.code))}
                                            noOptionsMessage={() => "Sem opções"}
                                            onChange={(e) => { setRubrica(e) }} />
                                    </div>
                                    <div className='rp_field'>
                                        <label className='rp_label'>Classe Financeira</label>
                                        <Select classNamePrefix='rp' placeholder="Selecione uma classe financeira" id='cfinanceira'
                                            required={false} isClearable={true} isSearchable={true}
                                            getOptionValue={(c) => c.id} getOptionLabel={(c) => c.code + ' - ' + c.name}
                                            options={currentRubrica?.classefinanceira?.sort((a, b) => a.code.localeCompare(b.code))}
                                            noOptionsMessage={() => "Sem opções"}
                                            onChange={(e) => { setCFinanceira(e) }} />
                                    </div>
                                </div>
                                {(userData.department === "ADMINISTRATIVO" || setor === "ADMINISTRATIVO") &&
                                    <div className='rp_field_row rp_budget_row'>
                                        <div className='rp_field'>
                                            <label className='rp_label'>Competência</label>
                                            <Select id='competencia' classNamePrefix='rp' styles={customOption}
                                                isClearable={false} required={true} isSearchable={true}
                                                getOptionLabel={(c) => c.value} getOptionValue={(c) => c.value}
                                                options={competencias} placeholder="Selecione uma competência"
                                                onChange={(e) => { setCompetencia(e.value) }} />
                                        </div>
                                        {orçamento &&
                                            <div className='rp_budget_info'>
                                                <span>Valor total: {orçamento.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                                <span>Saldo: <span style={{ color: orçamento.saldo < 0 ? '#ff6b6b' : orçamento.saldo === 0 ? 'orange' : 'rgba(0,225,215,0.9)' }}>{orçamento.saldo.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span></span>
                                            </div>
                                        }
                                    </div>
                                }
                                {(userData.department === "COMPRAS" || setor === "COMPRAS") &&
                                    <div className='rp_field_row rp_budget_row'>
                                        <div className='rp_field'>
                                            <label className='rp_label'>Orçamento</label>
                                            <Select id='projeto' classNamePrefix='rp' styles={customOption}
                                                isClearable={false} required={false} isSearchable={true}
                                                getOptionLabel={(o) => o.orcamento} getOptionValue={(o) => o.orcamento}
                                                options={orçamentos.filter((o) => o.projeto === RP.projeto?.name).sort((a, b) => b.orcamento.localeCompare(a.orcamento))}
                                                placeholder="Selecione um orçamento"
                                                onChange={(e) => { setOrçamento(e); setOrçamento(orçamentos.find(orç => orç.orcamento === e.orcamento)); setOrcamento(e.orcamento) }}
                                                isLoading={orçamentos.length === 0}
                                                noOptionsMessage={() => "Sem opções"}
                                                loadingMessage={() => "Carregando orçamentos..."} />
                                        </div>
                                        {orçamento &&
                                            <div className='rp_budget_info'>
                                                <span>Valor total: {orçamento.valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span>
                                                <span>Saldo: <span style={{ color: orçamento.saldo < 0 ? '#ff6b6b' : orçamento.saldo === 0 ? 'orange' : 'rgba(0,225,215,0.9)' }}>{orçamento.saldo.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}</span></span>
                                            </div>
                                        }
                                    </div>
                                }
                            </div>

                            <hr className='rp_divider' />

                            <div className='rp_section'>
                                <span className='rp_section_title'>Descrição</span>
                                <textarea placeholder='Insira o texto' className='rp_textarea' id="desc" maxLength={255} onChange={(e) => saveRP(e)} required />
                            </div>

                            <hr className='rp_divider' />

                            <div className='rp_section'>
                                <div className='rp_section_header_row'>
                                    <span className='rp_section_title'>Itens</span>
                                    <div className='rp_item_btns'>
                                        <button type='button' className='rp_btn_add_item' onClick={() => Additem()}>+ Adicionar item</button>
                                        {itens.length > 0 && <button type='button' className='rp_btn_del_item' onClick={() => { delItem() }}>Excluir último</button>}
                                    </div>
                                </div>
                                {itens.map((item, i) => (
                                    <div key={i} className='rp_item_row'>
                                        <div className='rp_field rp_field_wide'>
                                            <label className='rp_label'>Item</label>
                                            <input required id='name' type="text" className='rp_input' onChange={(e) => saveItem(e, i)} />
                                        </div>
                                        <div className='rp_field rp_field_narrow'>
                                            <label className='rp_label'>Valor (R$)</label>
                                            <input required id='valor' type="number" step={0.01} className='rp_input' onChange={(e) => { saveItem(e, i); totalvalue() }} onWheel={(e) => e.target.blur()} />
                                        </div>
                                    </div>
                                ))}
                                {itens.length > 0 &&
                                    <div className='rp_total_row'>
                                        Valor total: {valortotal.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })}
                                    </div>
                                }
                                {itens.length > 0 && userData.department === "RH" &&
                                    <div className='rp_provisao_row'>
                                        <label>Utilizar conta provisão?</label>
                                        <input id='provisaocheckbox' type='checkbox' onChange={(e) => { setProvisao(!provisao) }} />
                                    </div>
                                }
                                {itens.length > 0 &&
                                    document.getElementById("provisaocheckbox") !== null && document.getElementById("provisaocheckbox").checked &&
                                    <div className='rp_provisao_value'>
                                        <label className='rp_label'>Valor a debitar da conta provisão</label>
                                        <div className='rp_provisao_input_row'>
                                            <span>R$</span>
                                            <input id='contaprovisao' className='rp_input rp_input_small' type="number" placeholder='0.00' step={0.01} min={0.0} onChange={(e) => saveRP(e)} />
                                        </div>
                                    </div>
                                }
                            </div>

                            <hr className='rp_divider' />

                            <div className='rp_section'>
                                <span className='rp_section_title'>Forma de Pagamento</span>
                                <select id="selectpayment" className='rp_payment_select' value={payment} onChange={(e) => setpayment(e.target.value)}>
                                    <option>DINHEIRO</option>
                                    <option>BOLETO</option>
                                    <option>CRÉDITO EM C/C</option>
                                    <option>PIX</option>
                                </select>
                                {payment === "CRÉDITO EM C/C" &&
                                    <div className='rp_cc_fields'>
                                        <div className='rp_cc_row'>
                                            <span className='rp_cc_label'>BANCO</span>
                                            <div className='rp_field_inline'><label className='rp_label_sm'>N°</label><input required className='rp_input rp_input_n' id='credito_banco_n' onChange={(e) => saveRP(e)} type='text' /></div>
                                            <div className='rp_field_inline'><label className='rp_label_sm'>NOME</label><input required className='rp_input rp_input_nome' id='credito_banco_nome' onChange={(e) => saveRP(e)} type='text' /></div>
                                        </div>
                                        <div className='rp_cc_row'>
                                            <span className='rp_cc_label'>AGÊNCIA</span>
                                            <div className='rp_field_inline'><label className='rp_label_sm'>N°</label><input required className='rp_input rp_input_n' id='credito_agencia_n' onChange={(e) => saveRP(e)} type="text" /></div>
                                            <div className='rp_field_inline'><label className='rp_label_sm'>NOME</label><input required className='rp_input rp_input_nome' id='credito_agencia_nome' onChange={(e) => saveRP(e)} type="text" /></div>
                                        </div>
                                        <div className='rp_cc_row'>
                                            <span className='rp_cc_label'>C/C</span>
                                            <div className='rp_field_inline'><label className='rp_label_sm'>N°</label><input required className='rp_input rp_input_n' id='credito_cc_n' onChange={(e) => saveRP(e)} type='text' /></div>
                                        </div>
                                    </div>
                                }
                                {payment === "PIX" &&
                                    <div className='rp_pix_row'>
                                        <label className='rp_label'>Chave PIX</label>
                                        <input id='pix' onChange={(e) => saveRP(e)} required className='rp_input rp_input_pix' type="text" />
                                    </div>
                                }
                            </div>

                            <hr className='rp_divider' />

                            <div className='rp_section'>
                                <span className='rp_section_title'>Anexos</span>
                                <input id='files' className='rp_file_input' type='file' webkitdirectory directory multiple />
                            </div>

                        </div>
                        <div className='rp_submit_row'>
                            <button className='rp_submit_btn' type="submit">Enviar Requisição</button>
                        </div>
                    </form>
                    :
                    <div className="favorecido-container">
                        <div className="favorecido-form-container">
                            <form onSubmit={(e) => sendFavorecido(e)}>
                                <div className="input-group">
                                    <label className="input-label">Nome do favorecido: </label>
                                    <input
                                        className="favorecido-input"
                                        id="name"
                                        required
                                        onChange={(e) => saveFavorecido(e)}
                                        type="text"
                                    />
                                </div>

                                <div className="input-group">
                                    <label className="input-label">Documento do favorecido: </label>
                                    <label className="radio-label">
                                        <input
                                            type="radio"
                                            name="cpf/cnpj"
                                            defaultChecked
                                            onClick={() => { setdoc("cpf") }}
                                        />
                                        CPF
                                    </label>
                                    <label className="radio-label">
                                        <input
                                            type="radio"
                                            name="cpf/cnpj"
                                            onClick={() => { setdoc("cnpj") }}
                                        />
                                        CNPJ
                                    </label>

                                    {doc === "cpf" ? (
                                        <ReactInputMask
                                            id="document"
                                            required
                                            onChange={(e) => saveFavorecido(e)}
                                            mask="999.999.999-99"
                                            className="favorecido-input docfavorecido-input"
                                        />
                                    ) : (
                                        <ReactInputMask
                                            id="document"
                                            required
                                            onChange={(e) => saveFavorecido(e)}
                                            mask="99.999.999/9999-99"
                                            className="favorecido-input docfavorecido-input"
                                        />
                                    )}
                                </div>

                                <div className="submit-container">
                                    <input
                                        className="favorecido-submit-btn"
                                        type="submit"
                                    />
                                </div>
                            </form>

                            <div className="favorecidos-list-container">
                                <label className="favorecidos-list-label">Favorecidos registrados</label>
                                <hr className="favorecidos-list-divider" />
                                {favorecidoslist.map((fav) => (
                                    <div className="favorecido-item" key={fav.document}>
                                        <label className="favorecido-name">{fav.name}</label>
                                        <div
                                            onClick={() => deleteFav(fav.document, fav.name)}
                                            className="favorecido-delete-btn"
                                        >
                                            <MdBlock />
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                }
                {userData.department === "RH" ?
                    <><Link to={'/RH/controleRP'}><div className='redirect_confecrp'><IoIosArrowForward size={'40px'}></IoIosArrowForward></div></Link></>
                    : userData.department === "COMPRAS" ?
                        <><Link to={'/Compras/controleRP'}><div className='redirect_confecrp'><IoIosArrowForward size={'40px'}></IoIosArrowForward></div></Link></>
                        :
                        <><Link to={'/Administrativo/controleRP'}><div className='redirect_confecrp'><IoIosArrowForward size={'40px'}></IoIosArrowForward></div></Link></>
                }
            </div>
            {LoadingAnimation ?
                <div style={{ position: 'fixed', top: '90%', right: 0 }}>
                    <FourSquare size='small' color="lightblue"></FourSquare>
                </div>
                : null}
        </div >
    )
}