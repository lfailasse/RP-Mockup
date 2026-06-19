import { useContext, useEffect, useRef, useState } from 'react'
import axiosInstance from '../Axios/axios'
import { AuthContext } from '../Contexts/AuthContext'

export function useApprovalPage(fetchEndpoint, approveEndpoint, rejectEndpoint = '/rp/reject') {
    const { headers } = useContext(AuthContext)

    const [signature1, setSignature1] = useState()
    const [signature2, setSignature2] = useState()  
    const [RPs, setRPs] = useState([])
    const [RPView, setRPView] = useState([])
    const [view, setView] = useState([false])
    const [Loading, setLoading] = useState(false)
    const [Details, setDetails] = useState(false)
    const [PDFAnexos, setPDFAnexos] = useState(false)
    const [PDFViewAnexos, setPDFViewAnexos] = useState(false)
    const [LoadingAnimation, setLoadingAnimation] = useState(false)
    const [loadingAnexos, setLoadingAnexos] = useState(false)
    const [RPID, setRPID] = useState()
    const [trigger, setTrigger] = useState(false)
    const [RPHistory, setRPHistory] = useState([])
    const [isClickingInside, setIsClickingInside] = useState(false)
    const pdfViewRef = useRef()

    useEffect(() => {
        getAllRP()
    }, [])

    useEffect(() => {
        if (!RPID) return
        async function historicoRP() {
            const res = await axiosInstance.get(`/log/${RPID}`, { headers })
            setRPHistory(res.data)
        }
        historicoRP()
    }, [view])

    useEffect(() => {
        if (!RPID) return
        const abortController = new AbortController()
        const { signal } = abortController

        async function fetchAnexos() {
            setLoadingAnexos(true)
            setRPView([])
            try {
                const res = await axiosInstance.get(`/rp/financeirorps/${RPID}`, { headers, signal })
                if (res?.data) setRPView(res.data)
            } catch (err) {
                if (err.name !== 'AbortError' && err.name !== 'CanceledError') {
                    console.error('Erro ao buscar anexos:', err)
                }
            } finally {
                setLoadingAnexos(false)
            }
        }

        fetchAnexos()
        return () => abortController.abort()
    }, [RPID, trigger])

    useEffect(() => {
        const hasPDF = RPView.some(a => a.contentType === 'application/pdf')
        setPDFAnexos(hasPDF)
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

    async function getAllRP() {
        setLoading(true)
        const res = await axiosInstance.get(fetchEndpoint, { headers })
        setRPs(res.data)
        setLoading(false)
    }

    async function getSignature1(id) {
        if (id == null) { setSignature1(null); return }
        const res = await axiosInstance.get(`/user/signature?id=${id}`, {
            headers, 'Content-Type': 'image/jpg', responseType: 'blob'
        })
        setSignature1(URL.createObjectURL(res.data))
    }

    async function getSignature2(id) {
        if (id == null) { setSignature2(null); return }
        const res = await axiosInstance.get(`/user/signature?id=${id}`, {
            headers, 'Content-Type': 'image/jpg', responseType: 'blob'
        })
        setSignature2(URL.createObjectURL(res.data))
    }

    async function deleteAnexo(id, name) {
        if (window.confirm(`Deseja deletar o anexo ${name}?`)) {
            setLoadingAnimation(true)
            await axiosInstance.delete(`/rp/anexosrp/${id}`, { headers })
            setLoadingAnimation(false)
        }
        setTrigger(t => !t)
    }

    async function addFiles(id) {
        if (!window.confirm(`Deseja adicionar os anexos à ${id}?`)) return
        setLoadingAnimation(true)
        const fd = new FormData()
        const input = document.getElementById('files')
        if (input?.files?.length > 0) {
            Array.from(input.files).forEach(f => fd.append('files', f))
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

    function viewpdf(i) {
        setView(prev => {
            const len = i == null ? prev.length : Math.max(prev.length, i + 1)
            return Array.from({ length: len }, (_, idx) => idx === i ? !prev[idx] : false)
        })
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

    async function loadSignaturesAndOpen(index, sig1Id, sig2Id) {
        await Promise.all([getSignature1(sig1Id), getSignature2(sig2Id)])
        viewpdf(index)
    }

    async function aprovarRP(id) {
        if (!window.confirm(`Deseja aprovar esta RP? (${id})`)) return
        await axiosInstance.patch(`${approveEndpoint}/${id}`, {}, { headers })
        setRPs(prev => Array.isArray(prev) ? prev.filter(rp => rp.id !== id) : prev)
        setView([false])
        getAllRP()
    }

    function openModal() {
        document.getElementById('modal_dialog').showModal()
    }

    function closeModal() {
        document.getElementById('modal_dialog').close()
    }

    async function rejectRP(e, id) {
        e.preventDefault()
        if (window.confirm(`Deseja devolver a RP ${id}?`)) {
            const fd = new FormData()
            fd.append('reason', document.getElementById('dialog_reason').value)
            await axiosInstance.patch(`${rejectEndpoint}/${id}`, fd, { headers })
        }
        document.getElementById('modal_dialog').close()
        alert('Efetuado com sucesso!')
        setView([false])
        getAllRP()
    }

    function showDetails() {
        setDetails(d => !d)
    }

    function handleClickDialog() {
        setPDFViewAnexos(prev => !prev)
        setIsClickingInside(true)
    }

    return {
        signature1, signature2,
        RPs, RPView,
        view, setView,
        Loading,
        Details,
        PDFAnexos,
        PDFViewAnexos,
        LoadingAnimation,
        loadingAnexos,
        RPID, setRPID,
        trigger,
        RPHistory,
        pdfViewRef,
        getAllRP,
        getSignature1, getSignature2,
        loadSignaturesAndOpen,
        deleteAnexo, addFiles,
        viewpdf,
        base64ToArrayBuffer,
        aprovarRP,
        openModal, closeModal, rejectRP,
        showDetails,
        handleClickDialog,
    }
}
