import { useContext, useEffect, useRef, useState } from 'react'
import axiosInstance from '../Axios/axios'
import { AuthContext } from '../Contexts/AuthContext'

export function useControlePage(department, notifSetor) {
    const { headers, userData } = useContext(AuthContext)

    const [RPs, setRPs] = useState([null])
    const [NPages, setNPages] = useState([])
    const [CPage, setCPage] = useState(0)
    const [Search, setSearch] = useState('')
    const [Filtered, setFiltered] = useState(false)
    const [Period, setPeriod] = useState(0)
    const [StartDate, setStartDate] = useState()
    const [EndDate, setEndDate] = useState()
    const [Loading, setLoading] = useState(false)
    const [Filtertype, setFiltertype] = useState('Favorecido')
    const [CFilter, setCFilter] = useState('Todos')
    const [Column, setColumn] = useState('count')
    const [Order, setOrder] = useState(true)
    const [view, setView] = useState([false])

    const [RPView, setRPView] = useState([])
    const [loadingAnexos, setLoadingAnexos] = useState(false)
    const [PDFAnexos, setPDFAnexos] = useState(false)
    const [PDFViewAnexos, setPDFViewAnexos] = useState(false)
    const [LoadingAnimation, setLoadingAnimation] = useState(false)
    const [RPID, setRPID] = useState()
    const [trigger, setTrigger] = useState(false)
    const pdfViewRef = useRef()
    const [isClickingInside, setIsClickingInside] = useState(false)

    const [signature1, setSignature1] = useState()
    const [signature2, setSignature2] = useState()
    const [signatureContratos, setSignatureContratos] = useState()

    const [Details, setDetails] = useState(false)
    const [RPHistory, setRPHistory] = useState([])

    const [editRP, setEditRP] = useState()
    const [nEditRP, setNEditRP] = useState({})
    const [editingRP, seteditingRP] = useState(false)
    const [currentFP, setCurrentFP] = useState()
    const [editFavorecido, setEditFavorecido] = useState({})
    const [loadingfavorecido, setLoadingfavorecido] = useState(true)
    const [LoadingDoc, setLoadingDoc] = useState(false)
    const [currentdocument, setCurrentdocument] = useState()
    const [currentProject, setCurrentProject] = useState()
    const [currentRubrica, setCurrentRubrica] = useState()
    const [currentCenc, setCurrentCenc] = useState()
    const [currentClasseFinanceira, setCurrentClasseFinanceira] = useState()
    const [selectedRubrica, setSelectedRubrica] = useState()
    const [selectedCFinanceira, setSelectedCFinanceira] = useState()
    const [SelectedCenC, setSelectedCenC] = useState()
    const [rateioEditCC, setRateioEditCC] = useState([])

    const [Classificacoes, setClassificacoes] = useState()
    const [Centrosdecustos, setCentrosdecustos] = useState()
    const [Projetos, setProjetos] = useState()
    const [Favorecidos, setFavorecidos] = useState()

    const [cancel, setcancel] = useState()
    const [notifModal, setNotifModal] = useState(false)
    const [notifIcon, setNotifIcon] = useState()

    useEffect(() => {
        axiosInstance.get('/classificacao', { headers }).then(r => setClassificacoes(r.data))
        axiosInstance.get('/cenc', { headers }).then(r => setCentrosdecustos(r.data))
        axiosInstance.get('/projects', { headers }).then(r => setProjetos(r.data))
        axiosInstance.get('/rp/favorecidos', { headers }).then(r => setFavorecidos(r.data))
    }, [])

    useEffect(() => {
        searchrpwfilter()
        pages()
    }, [CPage, CFilter, Column, Order, Period, StartDate, EndDate, trigger])

    useEffect(() => {
        async function historicoRP() {
            if (!RPID) return
            const res = await axiosInstance.get(`/log/${RPID}`, { headers })
            setRPHistory(res.data)
        }
        historicoRP()
    }, [view])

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
        setPDFAnexos(RPView.some(a => a.contentType === 'application/pdf'))
    }, [RPView, trigger])

    useEffect(() => {
        if (!editRP) return

        if (editingRP) {
            setCurrentFP(editRP?.pagamento)
            seteditingRP(false)
        } else {
            const el = document.getElementById('pagamento')
            if (el) setCurrentFP(el.value)
        }

        const select = document.getElementById('pagamento')
        if (select) {
            for (const opt of select.options) opt.defaultSelected = opt.value === editRP.pagamento
        }

        if (currentFP === 'CRÉDITO EM C/C') {
            const vals = {
                banco_n: editFavorecido?.credito_banco_n || '',
                banco_nome: editFavorecido?.credito_banco_nome || '',
                agencia_n: editFavorecido?.credito_agencia_n || '',
                agencia_nome: editFavorecido?.credito_agencia_nome || '',
                cc_n: editFavorecido?.credito_cc_n || '',
            }
            for (const [id, val] of Object.entries(vals)) {
                const el = document.getElementById(id)
                if (el) el.defaultValue = val
            }
            setNEditRP(prev => ({ ...prev, ...vals, anexo: '' }))
        } else if (currentFP === 'PIX') {
            const anexo = editFavorecido?.pix || ''
            const el = document.getElementById('anexo')
            if (el) el.defaultValue = anexo
            setNEditRP(prev => ({ ...prev, banco_n: '', banco_nome: '', agencia_n: '', agencia_nome: '', cc_n: '', anexo }))
        }
    }, [editFavorecido, loadingfavorecido, currentFP, editRP, editingRP])

    useEffect(() => {
        if (!editRP?.projeto?.id) return
        editRPProject(editRP.projeto.id)
        setSelectedCFinanceira(editRP?.classefinanceira ?? null)
        setCurrentClasseFinanceira(editRP?.rubrica?.classefinanceira)
        setSelectedCenC(editRP?.centrodecustos)
        setSelectedRubrica(editRP?.rubrica ?? null)
    }, [editRP])

    useEffect(() => {
        const el = document.getElementById('documento')
        if (el) el.value = currentdocument?.document || ''
        if (currentdocument) {
            setNEditRP(prev => ({ ...prev, favorecido: currentdocument?.name, documento: currentdocument?.document }))
        }
    }, [currentdocument])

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

    useEffect(() => {
        if (!notifSetor) return
        axiosInstance.get(`rp/notificacaorejected?setor=${notifSetor}`, { headers })
            .then(r => setNotifIcon(r.data))
    }, [CPage, CFilter, Period, StartDate, EndDate, trigger])

    async function searchrpwfilter() {
        setView([false])
        setLoading(true)
        try {
            const page = Filtered ? CPage : 0
            const res = await axiosInstance.get(
                `/rp/search?filterType=${Filtertype}&filterSearch=${Search.toUpperCase()}&page=${page}&days=${Period}&startDate=${StartDate}&endDate=${EndDate}&filter=${CFilter}&department=${department}&role=${userData.role}&sortColumn=${Column}&order=${Order}`,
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

    function sortColumn(e) {
        if (Column !== e) { setColumn(e); setOrder(true) }
        else setOrder(o => !o)
    }

    function setperiod(e) {
        const map = { 'Todo o período': 0, 'Últimos 7 dias': 7, 'Últimos 15 dias': 15, 'Últimos 30 dias': 30, 'Período informado': 4 }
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
        setCPage(0)
        setCFilter(e)
    }

    function viewpdf(i) {
        setView(prev => {
            const len = i == null ? prev.length : Math.max(prev.length, i + 1)
            return Array.from({ length: len }, (_, idx) => idx === i ? !prev[idx] : false)
        })
    }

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

    async function addFiles(id) {
        if (!window.confirm(`Deseja adicionar os anexos à ${id}?`)) return
        setLoadingAnimation(true)
        const fd = new FormData()
        const input = document.getElementById('files')
        if (input?.files?.length > 0) {
            for (const f of input.files) fd.append('files', f)
        } else {
            fd.append('files', null)
        }
        fd.append('id', new Blob([id], { type: 'application/json' }))
        await axiosInstance.patch('/rp/anexosrp', fd, { headers })
        alert(`Anexos adicionados à ${id}`)
        setLoadingAnimation(false)
        setTrigger(t => !t)
        if (input) input.value = null
    }

    async function deleteAnexo(id, name) {
        if (window.confirm(`Deseja deletar o anexo ${name}?`)) {
            setLoadingAnimation(true)
            await axiosInstance.delete(`/rp/anexosrp/${id}`, { headers })
            setLoadingAnimation(false)
        }
        setTrigger(t => !t)
    }

    async function cancelRP(id) {
        if (!window.confirm(`Deseja cancelar esta RP? (${id})`)) return
        try {
            await axiosInstance.patch(`/rp/cancel/${id}`, {}, { headers })
            alert('Cancelada com sucesso!')
            searchrpwfilter()
            pages()
        } catch {
            alert('Erro ao cancelar a RP')
        }
    }

    function saveModel(id) {
        if (!window.confirm(`Deseja salvar esta RP? (${id})`)) return
        try {
            const modelName = window.prompt('Digite um nome para o modelo')
            if (modelName != null) {
                axiosInstance.patch(`/rp/savemodel/${id}?name=${modelName}`, {}, { headers })
                alert(`Modelo "${modelName}" salvo com sucesso!`)
            } else {
                window.alert('Cancelado')
            }
        } catch {
            alert('Erro ao salvar o modelo, tente novamente')
        }
    }

    async function signRP(id, type) {
        if (!window.confirm(`Deseja assinar a RP (${id})?`)) return
        try {
            await axiosInstance.patch(`/rp/signature/${id}?type=${type}`, {}, { headers })
            window.location.reload()
        } catch {
            alert('Erro ao assinar a RP')
        }
    }

    async function prontoAprovacao(e, id) {
        if (!window.confirm(`Deseja marcar a requisição ${id} como pronta para aprovação?`)) return
        await axiosInstance.patch(`/rp/pronto/${id}`, {}, { headers })
        setTrigger(t => !t)
    }

    function openRejectModal() {
        document.getElementById('modal_dialog').showModal()
        document.getElementById('dialog_reason')?.focus()
    }

    function closeRejectModal() {
        document.getElementById('modal_dialog').close()
        const el = document.getElementById('dialog_reason')
        if (el) el.value = ''
    }

    function openDevolucaoDialog() {
        document.getElementById('devolucaoDialog').showModal()
    }

    function closeDevolucaoDialog() {
        document.getElementById('devolucaoDialog').close()
    }

    async function rejectRP(e, id) {
        e.preventDefault()
        if (window.confirm(`Deseja rejeitar e solicitar alterações para a RP ${id}?`)) {
            const fd = new FormData()
            fd.append('reason', document.getElementById('dialog_reason').value)
            await axiosInstance.patch(`/rp/reject/projeto/${id}`, fd, { headers })
        }
        closeRejectModal()
        alert('Efetuado com sucesso!')
        searchrpwfilter()
    }

    async function devolverRP(e, id) {
        e.preventDefault()
        if (window.confirm(`Deseja solicitar alterações para a RP ${id}?`)) {
            const fd = new FormData()
            fd.append('reason', document.getElementById('devolucao_reason').value)
            await axiosInstance.patch(`/rp/reject/projeto/${id}`, fd, { headers })
        }
        closeDevolucaoDialog()
        alert('Efetuado com sucesso!')
        searchrpwfilter()
    }

    function showDetails() {
        setDetails(d => !d)
    }

    function handleClickDialog() {
        setPDFViewAnexos(prev => !prev)
        setIsClickingInside(true)
    }

    async function rpEditOpen(id) {
        const res = await axiosInstance.get(`/rp/searchbyid/${id}`, { headers })
        setEditRP(res.data)
        setNEditRP({})
        setRateioEditCC(res.data.rateioCentrosDeCusto || [])
        setSelectedCenC(res.data.centrodecustos)
        if (res.data.projeto?.id) {
            const proj = await axiosInstance.get(`/projects/${res.data.projeto.id}`, { headers })
            setCurrentProject(proj.data)
            setCurrentRubrica(proj.data.rubricas)
            setCurrentCenc(proj.data.centrodecustos)
            setSelectedRubrica(res.data.rubrica ?? null)
            setSelectedCFinanceira(res.data.classefinanceira ?? null)
        }
        searchDocument(res.data.documento)
        seteditingRP(true)
        document.getElementById('rpedit').showModal()
        document.getElementById('favorecido')?.focus()
        setLoadingfavorecido(v => !v)
    }

    function editDataRP(e) {
        setNEditRP(prev => ({ ...prev, [e.target.id]: e.target.value }))
    }

    async function editRPProject(e) {
        const newRP = { ...nEditRP }
        if (e?.target) newRP[e.target.id] = e.target.value
        const projectId = e?.target ? e.target.value : e
        const proj = await axiosInstance.get(`/projects/${projectId}`, { headers })
        setCurrentProject(proj.data)
        setCurrentRubrica(proj.data.rubricas)
        setCurrentCenc(proj.data.centrodecustos)
        if (e?.target && e.target.value !== currentProject?.id) {
            setCurrentClasseFinanceira(proj.data.rubricas[0]?.classefinanceira)
            setSelectedCenC(proj.data.centrodecustos[0])
        } else {
            setSelectedRubrica(editRP?.rubrica ?? null)
        }
        newRP['centrodecustos'] = e?.target ? proj.data.centrodecustos[0] : (editRP?.centrodecustos ?? proj.data.centrodecustos[0])
        newRP['projeto'] = proj.data
        if (e?.target && e.target.value !== currentProject?.id) {
            newRP['rubrica'] = null
            newRP['classefinanceira'] = null
        }
        setNEditRP(newRP)
    }

    function editRPCentrodeCustos(e) {
        const cenc = currentProject.centrodecustos.find(c => c.id === Number(e.target.value))
        setSelectedCenC(cenc)
        setNEditRP(prev => ({ ...prev, centrodecustos: cenc }))
        if (!cenc || cenc.name !== 'RATEIO') {
            setRateioEditCC([])
        } else {
            setRateioEditCC(currentProject.centrodecustos.filter(c => c.name !== 'RATEIO'))
        }
    }

    async function editRPRubrica(e) {
        const rubrica = await axiosInstance.get(`/rubricas/${e.target.value}`, { headers })
        setCurrentClasseFinanceira(rubrica.data.classefinanceira)
        setSelectedRubrica(rubrica.data)
        setNEditRP(prev => ({ ...prev, [e.target.id]: e.target.value, rubrica: rubrica.data, classefinanceira: rubrica.data.classefinanceira[0] }))
    }

    function editRPClasseFinanceira(e) {
        const cf = selectedRubrica.classefinanceira.find(c => c.id === Number(e.target.value))
        setSelectedCFinanceira(cf)
        setNEditRP(prev => ({ ...prev, classefinanceira: cf }))
    }

    function editDataRPItems(e, index) {
        const rpitems = [...(editRP?.rpitems || [])]
        rpitems[index] = {
            ...rpitems[index],
            [e.target.id]: e.target.id === 'valor'
                ? (e.target.value === '' ? 0 : Number(e.target.value))
                : e.target.value
        }
        setEditRP(prev => ({ ...prev, rpitems }))
        setNEditRP(prev => ({ ...prev, rpitems }))
    }

    async function sendEditRP(e, id) {
        e.preventDefault()
        if (!window.confirm(`Deseja atualizar esta RP? (${id})`)) return
        const entityRP = { ...nEditRP }
        delete entityRP.rpitems
        const payload = {
            entityRP,
            rpitems: Object.hasOwn(nEditRP, 'rpitems') ? nEditRP.rpitems : (editRP?.rpitems || []),
            rateioIds: rateioEditCC.map(c => c.id)
        }
        await axiosInstance.patch(`/rp/editar/${id}`, payload, { headers })
        window.location.reload()
    }

    function onFavorecidoChange(e) {
        setLoadingDoc(true)
        searchFavDoc(e)
        searchDocument(e.target.value)
    }

    async function searchFavDoc(e) {
        const res = await axiosInstance.get(`/rp/favorecidos/documento?doc=${e.target.value}`, { headers })
        setCurrentdocument(res.data)
        setLoadingDoc(false)
    }

    async function searchDocument(doc) {
        if (doc === null) { setEditFavorecido(''); return }
        try {
            const res = await axiosInstance.get(`/rp/favorecidos/documento?doc=${doc}`, { headers })
            setEditFavorecido(res.data)
        } catch { }
    }

    function addItems() {
        const rpitems = [...(editRP?.rpitems || []), { name: '', valor: 0 }]
        setEditRP(prev => ({ ...prev, rpitems }))
        setNEditRP(prev => ({ ...prev, rpitems }))
    }

    function delItems() {
        const rpitems = [...(editRP?.rpitems || [])]
        if (rpitems.length > 0) rpitems.splice(rpitems.length - 1, 1)
        setEditRP(prev => ({ ...prev, rpitems }))
        setNEditRP(prev => ({ ...prev, rpitems }))
    }

    return {
        RPs, NPages, CPage, setCPage,
        Search, setSearch,
        Filtered, setFiltered,
        Period, Column, Order, CFilter,
        Filtertype, setFiltertype,
        view, Loading, loadingAnexos,
        RPView, setRPView, PDFAnexos, PDFViewAnexos, LoadingAnimation,
        RPID, setRPID, trigger,
        pdfViewRef,
        signature1, signature2, signatureContratos,
        Details, RPHistory,
        editRP, nEditRP,
        editFavorecido, setEditFavorecido,
        LoadingDoc,
        currentFP, setCurrentFP,
        currentProject, currentRubrica, currentCenc, currentClasseFinanceira,
        selectedRubrica, selectedCFinanceira, SelectedCenC,
        rateioEditCC, setRateioEditCC,
        Classificacoes, Centrosdecustos, Projetos, Favorecidos,
        cancel, setcancel,
        notifModal, setNotifModal, notifIcon,
        searchrpwfilter, pages,
        viewpdf,
        getSignature1, getSignature2, getSignatureContratos,
        sortColumn, setperiod, setInformedDate, setFilterandSearch,
        base64ToArrayBuffer,
        cancelRP, saveModel, signRP,
        addFiles, deleteAnexo,
        prontoAprovacao, rejectRP,
        openRejectModal, closeRejectModal,
        openDevolucaoDialog, closeDevolucaoDialog,
        rejectRP, devolverRP,
        showDetails, handleClickDialog,
        rpEditOpen, editDataRP, onFavorecidoChange,
        editRPProject, editRPCentrodeCustos, editRPRubrica, editRPClasseFinanceira,
        editDataRPItems, sendEditRP,
        searchDocument, addItems, delItems,
    }
}
