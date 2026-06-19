import { useContext, useEffect, useRef, useState, useCallback } from 'react'
import { AuthContext } from '../Contexts/AuthContext'
import axiosInstance from '../Axios/axios'
import { useWebSocket } from '../../Hooks/useWebSocket'
import { IoClose, IoChatbubbles, IoArrowBack } from 'react-icons/io5'
import './ChatFloat.css'

const SETORES = ['ADMINISTRATIVO', 'COMPRAS', 'RH', 'ORCAMENTO', 'CONTRATOS', 'FINANCEIRO']

export const ChatFloat = () => {
    const { headers, userData, TestAuth, Token, matrizSubProject } = useContext(AuthContext)
    const [aberto, setAberto] = useState(false)
    const [view, setView] = useState('lista')
    const [aba, setAba] = useState('meus')
    const [meus, setMeus] = useState([])
    const [setor, setSetor] = useState([])
    const [selected, setSelected] = useState(null)
    const [texto, setTexto] = useState('')
    const [loading, setLoading] = useState(true)
    const [naoLidas, setNaoLidas] = useState({})
    const [novoTitulo, setNovoTitulo] = useState('')
    const [novoDescricao, setNovoDescricao] = useState('')
    const [novoSetor, setNovoSetor] = useState(SETORES[0])
    const [criando, setCriando] = useState(false)
    const [toast, setToast] = useState(null)
    const [toastSaindo, setToastSaindo] = useState(false)
    const toastTimerRef = useRef(null)
    const bottomRef = useRef()

    function showToast(chamado) {
        if (toastTimerRef.current) clearTimeout(toastTimerRef.current)
        setToastSaindo(false)
        setToast(chamado)
        toastTimerRef.current = setTimeout(() => fecharToast(), 6000)
    }

    function fecharToast() {
        setToastSaindo(true)
        setTimeout(() => setToast(null), 300)
    }

    const handleMessageReceived = useCallback((chamadoId, msg) => {
        if (msg.type === 'STATUS_UPDATE') {
            const update = c => c.id === chamadoId ? { ...c, status: msg.status } : c
            setMeus(prev => prev.map(update))
            setSetor(prev => prev.map(update))
            if (selected?.id === chamadoId) {
                setSelected(prev => ({ ...prev, status: msg.status }))
            }
            return
        }

        const isMe = msg.autor === userData?.username
        const isChamadoAberto = selected?.id === chamadoId

        setMeus(prev => prev.map(c => c.id === chamadoId
            ? { ...c, mensagens: [...(c.mensagens || []), msg] } : c))
        setSetor(prev => prev.map(c => c.id === chamadoId
            ? { ...c, mensagens: [...(c.mensagens || []), msg] } : c))
        if (isChamadoAberto) {
            setSelected(prev => ({ ...prev, mensagens: [...(prev.mensagens || []), msg] }))
        }

        if (!isMe && (!aberto || !isChamadoAberto)) {
            setNaoLidas(prev => ({ ...prev, [chamadoId]: (prev[chamadoId] || 0) + 1 }))
            if (Notification.permission === 'granted') {
                const chamado = meus.find(c => c.id === chamadoId) || setor.find(c => c.id === chamadoId)
                if (chamado) new Notification('Chamado: ' + chamado.titulo, {
                    body: `${msg.autorNome}: ${msg.conteudo.substring(0, 60)}`
                })
            }
        }
    }, [selected, aberto, meus, setor, userData])

    const handleNewChamado = useCallback((chamado) => {
        setSetor(prev => {
            if (prev.find(c => c.id === chamado.id)) return prev
            return [chamado, ...prev]
        })
        if (!aberto) {
            setNaoLidas(prev => ({ ...prev, [chamado.id]: 1 }))
        }
        showToast(chamado)
        if (Notification.permission === 'granted') {
            new Notification('Novo chamado recebido', {
                body: `${chamado.autorNome}: ${chamado.titulo}`
            })
        }
    }, [aberto])

    const { subscribe, unsubscribe, sendMessage } = useWebSocket({
        token: Token,
        department: userData?.department,
        onMessage: handleMessageReceived,
        onNewChamado: handleNewChamado
    })

    useEffect(() => {
        if (Notification.permission === 'default') Notification.requestPermission()
    }, [])


    useEffect(() => {
        if (!TestAuth) return
        axiosInstance.get('/chamados/setor', { headers }).then(r => {
            setSetor(r.data)
            r.data.forEach(c => { if (c.status !== 'RESOLVIDO') subscribe(c.id) })
        }).catch(() => {})
    }, [TestAuth])

    useEffect(() => {
        if (aberto) fetchAll()
    }, [aberto])

    useEffect(() => {
        if (selected) {
            subscribe(selected.id)
            setNaoLidas(prev => { const s = { ...prev }; delete s[selected.id]; return s })
        }
        return () => { if (selected) unsubscribe(selected.id) }
    }, [selected?.id])

    useEffect(() => {
        bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, [selected?.mensagens?.length])

    async function fetchAll() {
        try {
            if (userData?.role === 'ADMIN') {
                const r = await axiosInstance.get('/chamados/todos', { headers })
                setMeus(r.data)
                setSetor([])
                setLoading(false)
                r.data.forEach(c => { if (c.status !== 'RESOLVIDO') subscribe(c.id) })
            } else {
                const [r1, r2] = await Promise.all([
                    axiosInstance.get('/chamados/meus', { headers }),
                    axiosInstance.get('/chamados/setor', { headers })
                ])
                setMeus(r1.data)
                setSetor(r2.data)
                setLoading(false)
                r1.data.forEach(c => { if (c.status !== 'RESOLVIDO') subscribe(c.id) })
                r2.data.forEach(c => { if (c.status !== 'RESOLVIDO') subscribe(c.id) })
            }
        } catch (e) { console.error(e) }
    }

    async function criarChamado(e) {
        e.preventDefault()
        setCriando(true)
        try {
            const res = await axiosInstance.post('/chamados', {
                titulo: novoTitulo, descricao: novoDescricao, setorDestino: novoSetor
            }, { headers })
            setMeus(prev => [{ ...res.data, mensagens: [] }, ...prev])
            setSelected({ ...res.data, mensagens: [] })
            setNovoTitulo('')
            setNovoDescricao('')
            setNovoSetor(SETORES[0])
            setView('detalhe')
        } catch (e) { console.error(e) }
        setCriando(false)
    }

    async function assumir() {
        try {
            const res = await axiosInstance.patch(`/chamados/${selected.id}/assumir`, {}, { headers })
            const updated = { ...res.data, mensagens: selected.mensagens || [] }
            setSelected(updated)
            setMeus(prev => prev.map(c => c.id === selected.id ? updated : c))
            setSetor(prev => prev.map(c => c.id === selected.id ? updated : c))
        } catch (e) { console.error(e) }
    }

    async function resolver() {
        try {
            const res = await axiosInstance.patch(`/chamados/${selected.id}/resolver`, {}, { headers })
            const updated = { ...res.data, mensagens: selected.mensagens || [] }
            setSelected(updated)
            setMeus(prev => prev.map(c => c.id === selected.id ? updated : c))
            setSetor(prev => prev.map(c => c.id === selected.id ? updated : c))
        } catch (e) { console.error(e) }
    }

    function enviar(e) {
        e.preventDefault()
        if (!texto.trim()) return
        sendMessage(selected.id, userData.username, userData.name, texto)
        setTexto('')
    }

    function abrirChamado(c) {
        setSelected(c)
        setView('detalhe')
    }

    function voltar() {
        setSelected(null)
        setView('lista')
    }

    const lista = aba === 'meus' ? meus : setor
    const isAutor = selected?.autor === userData?.username
    const isAssumidor = selected?.assumidoPor === userData?.username
    const isAdmin = userData?.role === 'ADMIN'
    const isDoSetor = userData?.department === selected?.setorDestino
    const podeResponder = isAutor || isAssumidor || isAdmin
    const podeAssumir = (isDoSetor || isAdmin) && selected?.status === 'ABERTO'
    const podeResolver = (isAutor || isAssumidor || isAdmin) && selected?.status !== 'RESOLVIDO'
    const totalNaoLidas = Object.values(naoLidas).reduce((a, b) => a + b, 0)
    const chamadosAbertosSetor = setor.filter(c => c.status !== 'RESOLVIDO').length

    if (!TestAuth) return null

    return (
        <>
        {toast && (
            <div className={`chamado_toast${toastSaindo ? ' saindo' : ''}`} onClick={() => { fecharToast(); setAberto(true); setAba('setor') }}>
                <span className='chamado_toast_icon'>🔔</span>
                <div className='chamado_toast_body'>
                    <span className='chamado_toast_label'>Novo chamado no seu setor</span>
                    <span className='chamado_toast_titulo'>{toast.titulo}</span>
                    <span className='chamado_toast_autor'>{toast.autorNome}</span>
                </div>
                <button className='chamado_toast_fechar' onClick={e => { e.stopPropagation(); fecharToast() }}>×</button>
            </div>
        )}
        {!toast && chamadosAbertosSetor > 0 && !aberto && !matrizSubProject && (
            <div className='chamado_banner_persistente' onClick={() => { setAberto(true); setAba('setor') }}>
                <span className='chamado_banner_icon'>🔔</span>
                <span className='chamado_banner_texto'>
                    {chamadosAbertosSetor} chamado{chamadosAbertosSetor > 1 ? 's' : ''} aberto{chamadosAbertosSetor > 1 ? 's' : ''} no seu setor
                </span>
            </div>
        )}
        <div className={`chat_float${aberto ? ' aberto' : ''}`}>
            <button className='chat_float_btn' onClick={() => setAberto(!aberto)}>
                {aberto ? <IoClose size={24} /> : <IoChatbubbles size={24} />}
                {totalNaoLidas > 0 && !aberto && <span className='chat_badge'>{totalNaoLidas}</span>}
            </button>

            {aberto && (
                <div className='chat_float_window'>

                    {view === 'lista' && (
                        <div className='chat_float_lista'>
                            <div className='chat_float_header'>
                                <h3>{userData?.role === 'ADMIN' ? 'Todos os chamados' : 'Chamados'}</h3>
                                <button className='chat_btn_novo' onClick={() => setView('novo')} title='Novo chamado'>+</button>
                            </div>
                            {userData?.role !== 'ADMIN' && (
                                <div className='chat_float_abas'>
                                    <button className={`chat_aba${aba === 'meus' ? ' ativa' : ''}`} onClick={() => setAba('meus')}>Meus</button>
                                    {!matrizSubProject && <button className={`chat_aba${aba === 'setor' ? ' ativa' : ''}`} onClick={() => setAba('setor')}>Setor</button>}
                                </div>
                            )}
                            {loading ? (
                                <p className='chat_empty'>Carregando...</p>
                            ) : (
                                <div className='chat_float_items'>
                                    {lista.length === 0 && <p className='chat_empty'>Nenhum chamado</p>}
                                    {lista.map(c => {
                                        const assumidoPorMim = c.assumidoPor === userData?.username
                                        const assumidoPorOutro = c.status === 'ASSUMIDO' && !assumidoPorMim
                                        return (
                                            <div key={c.id}
                                                className={`chat_float_item${assumidoPorMim ? ' item_meu' : assumidoPorOutro ? ' item_outro' : ''}`}
                                                onClick={() => abrirChamado(c)}>
                                                <div className='chat_item_top'>
                                                    <span className='chat_item_titulo'>{c.titulo}</span>
                                                    <div style={{ display: 'flex', gap: '4px', alignItems: 'center' }}>
                                                        {naoLidas[c.id] > 0 && <span className='chat_item_badge'>{naoLidas[c.id]}</span>}
                                                        <span className={`chat_status chat_status_${c.status?.toLowerCase()}`}>{c.status}</span>
                                                    </div>
                                                </div>
                                                <div className='chat_item_bottom'>
                                                    <span className='chat_item_meta'>
                                                        {userData?.role === 'ADMIN'
                                                            ? `${c.autorNome} → ${c.setorDestino}`
                                                            : aba === 'setor' ? c.autorNome : c.setorDestino}
                                                    </span>
                                                    {c.status === 'ASSUMIDO' && (
                                                        <span className={`chat_item_assumido${assumidoPorMim ? ' por_mim' : ''}`}>
                                                            {assumidoPorMim ? '● você' : `● ${c.assumidoPorNome}`}
                                                        </span>
                                                    )}
                                                </div>
                                            </div>
                                        )
                                    })}
                                </div>
                            )}
                        </div>
                    )}

                    {view === 'novo' && (
                        <div className='chat_float_lista'>
                            <div className='chat_float_header'>
                                <button className='chat_btn_back' onClick={() => setView('lista')}><IoArrowBack size={16} /></button>
                                <h3>Novo chamado</h3>
                            </div>
                            <form className='chat_novo_form' onSubmit={criarChamado}>
                                <label className='chat_form_label'>Título</label>
                                <input className='chat_form_input' placeholder='Descreva o chamado...'
                                    value={novoTitulo} onChange={e => setNovoTitulo(e.target.value)} required />
                                <label className='chat_form_label'>Descrição <span style={{ opacity: 0.5 }}>(opcional)</span></label>
                                <textarea className='chat_form_input' placeholder='Detalhes adicionais...'
                                    value={novoDescricao} onChange={e => setNovoDescricao(e.target.value)}
                                    rows={3} style={{ resize: 'vertical' }} />
                                <label className='chat_form_label'>Setor destino</label>
                                <select className='chat_form_input' value={novoSetor} onChange={e => setNovoSetor(e.target.value)}>
                                    {SETORES.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                                <button type='submit' className='chat_form_submit' disabled={criando}>
                                    {criando ? 'Criando...' : 'Criar chamado'}
                                </button>
                            </form>
                        </div>
                    )}

                    {view === 'detalhe' && selected && (
                        <div className='chat_float_detalhe'>
                            <div className='chat_detalhe_header'>
                                <button className='chat_btn_back' onClick={voltar}><IoArrowBack size={16} /></button>
                                <div style={{ flex: 1, minWidth: 0 }}>
                                    <p className='chat_detalhe_titulo'>{selected.titulo}</p>
                                    <p className='chat_detalhe_meta'>
                                        {selected.autorNome} → {selected.setorDestino}
                                        {selected.assumidoPorNome && ` · ${selected.assumidoPorNome}`}
                                    </p>
                                </div>
                                <span className={`chat_status chat_status_${selected.status?.toLowerCase()}`}>{selected.status}</span>
                            </div>

                            <div className='chat_float_msgs'>
                                {selected.descricao && (
                                    <div className='chat_descricao_chamado'>
                                        <span className='chat_descricao_label'>Descrição</span>
                                        <p className='chat_descricao_texto'>{selected.descricao}</p>
                                    </div>
                                )}
                                {(!selected.mensagens || selected.mensagens.length === 0) && (
                                    <p className='chat_empty'>Nenhuma mensagem ainda.</p>
                                )}
                                {selected.mensagens?.map(msg => (
                                    <div key={msg.id} className={`chat_msg${msg.autor === userData.username ? ' meu' : ''}`}>
                                        <span className='chat_msg_autor'>{msg.autorNome}</span>
                                        <p className='chat_msg_texto'>{msg.conteudo}</p>
                                        <span className='chat_msg_data'>{msg.dataCriacao}</span>
                                    </div>
                                ))}
                                <div ref={bottomRef} />
                            </div>

                            <div className='chat_float_actions'>
                                {podeAssumir && <button onClick={assumir} className='chat_btn_acao' style={{ background: 'rgba(100,181,246,0.2)', color: 'rgba(100,181,246,0.9)' }}>Assumir</button>}
                                {podeResolver && <button onClick={resolver} className='chat_btn_acao' style={{ background: 'rgba(100,200,160,0.2)', color: 'rgba(100,200,160,0.9)' }}>Resolver</button>}
                            </div>

                            {selected.status === 'RESOLVIDO' ? (
                                <div className='chat_resolvido'>✓ Chamado resolvido</div>
                            ) : podeResponder ? (
                                <form onSubmit={enviar} className='chat_form_msg'>
                                    <input type='text' className='chat_form_input'
                                        placeholder={isDoSetor && !isAssumidor && !isAdmin ? 'Assuma para responder' : 'Mensagem...'}
                                        value={texto} onChange={e => setTexto(e.target.value)}
                                        disabled={isDoSetor && !isAssumidor && !isAdmin} />
                                    <button type='submit' className='chat_btn_enviar'
                                        disabled={isDoSetor && !isAssumidor && !isAdmin}>Enviar</button>
                                </form>
                            ) : null}
                        </div>
                    )}
                </div>
            )}
        </div>
        </>
    )
}

export default ChatFloat
