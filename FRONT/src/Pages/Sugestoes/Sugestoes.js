import { useContext, useEffect, useState } from 'react'
import { AuthContext } from '../../Components/Contexts/AuthContext'
import axiosInstance from '../../Components/Axios/axios'
import Head from '../../Components/Head'
import { BiUpvote, BiDownvote } from 'react-icons/bi'
import { IoChatbubbleOutline } from 'react-icons/io5'
import './Sugestoes.css'

function RespostaItem({ r, autorSugestao }) {
    return (
        <div className={`resposta_item${r.admin ? ' resposta_admin' : ''}`}>
            <div className='resposta_header'>
                <span className={`resposta_autor${r.admin ? ' resposta_autor_admin' : r.autor === autorSugestao ? ' resposta_autor_criador' : ''}`}>
                    {r.autorNome}
                    {r.admin && <span className='resposta_badge_admin'>ADMIN</span>}
                    {!r.admin && r.autor === autorSugestao && <span className='resposta_badge_criador'>autor</span>}
                </span>
                <span className='resposta_data'>{r.dataCriacao}</span>
            </div>
            <p className='resposta_conteudo'>{r.conteudo}</p>
        </div>
    )
}

function SugestaoCard({ s, onVotar, onResponder }) {
    const [showRespostas, setShowRespostas] = useState(false)
    const [showForm, setShowForm] = useState(false)
    const [texto, setTexto] = useState('')
    const [sending, setSending] = useState(false)

    async function enviarResposta(e) {
        e.preventDefault()
        if (!texto.trim()) return
        setSending(true)
        await onResponder(s.id, texto)
        setTexto('')
        setShowForm(false)
        setShowRespostas(true)
        setSending(false)
    }

    return (
        <div className='sugestao_card'>
            <div className='sugestao_votos'>
                <button className={`voto_btn voto_up${s.meuVoto === 'UP' ? ' ativo' : ''}`} onClick={() => onVotar(s.id, 'UP')} title='Upvote'>
                    <BiUpvote size={18} />
                </button>
                <span className='voto_saldo'>{s.upvotes - s.downvotes}</span>
                <button className={`voto_btn voto_down${s.meuVoto === 'DOWN' ? ' ativo' : ''}`} onClick={() => onVotar(s.id, 'DOWN')} title='Downvote'>
                    <BiDownvote size={18} />
                </button>
            </div>

            <div className='sugestao_conteudo'>
                <p className='sugestao_titulo'>{s.titulo}</p>
                {s.descricao && <p className='sugestao_descricao'>{s.descricao}</p>}
                <div className='sugestao_meta'>
                    <span>{s.autorNome}</span>
                    <span>·</span>
                    <span>{s.dataCriacao}</span>
                    <span>·</span>
                    <span>{s.upvotes} ▲ &nbsp; {s.downvotes} ▼</span>
                </div>

                <div className='sugestao_acoes'>
                    <button className='sugestao_btn_respostas' onClick={() => setShowRespostas(v => !v)}>
                        <IoChatbubbleOutline size={13} />
                        {s.respostas?.length > 0 ? `${s.respostas.length} resposta${s.respostas.length > 1 ? 's' : ''}` : 'Responder'}
                    </button>
                    {showRespostas && !showForm && (
                        <button className='sugestao_btn_responder' onClick={() => setShowForm(true)}>+ Responder</button>
                    )}
                </div>

                {showRespostas && (
                    <div className='respostas_area'>
                        {s.respostas?.map(r => (
                            <RespostaItem key={r.id} r={r} autorSugestao={s.autor} />
                        ))}

                        {showForm && (
                            <form className='resposta_form' onSubmit={enviarResposta}>
                                <textarea
                                    className='resposta_textarea'
                                    placeholder='Escreva sua resposta...'
                                    value={texto}
                                    onChange={e => setTexto(e.target.value)}
                                    rows={2}
                                    required
                                />
                                <div className='resposta_form_btns'>
                                    <button type='button' className='resposta_btn_cancelar' onClick={() => setShowForm(false)}>Cancelar</button>
                                    <button type='submit' className='resposta_btn_enviar' disabled={sending}>
                                        {sending ? 'Enviando...' : 'Enviar'}
                                    </button>
                                </div>
                            </form>
                        )}
                    </div>
                )}
            </div>
        </div>
    )
}

export const Sugestoes = () => {
    const { headers } = useContext(AuthContext)
    const [sugestoes, setSugestoes] = useState([])
    const [loading, setLoading] = useState(true)
    const [showForm, setShowForm] = useState(false)
    const [titulo, setTitulo] = useState('')
    const [descricao, setDescricao] = useState('')
    const [sending, setSending] = useState(false)

    useEffect(() => { fetchSugestoes() }, [])

    async function fetchSugestoes() {
        setLoading(true)
        const res = await axiosInstance.get('/sugestoes', { headers })
        setSugestoes(res.data)
        setLoading(false)
    }

    async function enviarSugestao(e) {
        e.preventDefault()
        if (!titulo.trim()) return
        setSending(true)
        const res = await axiosInstance.post('/sugestoes', { titulo, descricao }, { headers })
        setSugestoes(prev => [res.data, ...prev])
        setTitulo('')
        setDescricao('')
        setShowForm(false)
        setSending(false)
    }

    async function votar(id, tipo) {
        const res = await axiosInstance.patch(`/sugestoes/${id}/voto?tipo=${tipo}`, {}, { headers })
        setSugestoes(prev => prev
            .map(s => s.id === id ? res.data : s)
            .sort((a, b) => (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes))
        )
    }

    async function responder(id, conteudo) {
        const res = await axiosInstance.post(`/sugestoes/${id}/respostas`, { conteudo }, { headers })
        setSugestoes(prev => prev.map(s => s.id === id ? res.data : s))
    }

    return (
        <div className='sugestoes_container'>
            <Head title='Sugestões' />
            <div className='sugestoes_header'>
                <div>
                    <h2 className='sugestoes_title'>Sugestões</h2>
                    <p className='sugestoes_subtitle'>Vote nas ideias ou envie a sua</p>
                </div>
                <button className='sugestoes_btn_nova' onClick={() => setShowForm(v => !v)}>
                    {showForm ? 'Cancelar' : '+ Nova sugestão'}
                </button>
            </div>

            {showForm && (
                <form className='sugestoes_form' onSubmit={enviarSugestao}>
                    <input className='sugestoes_form_input' placeholder='Título da sugestão' value={titulo}
                        onChange={e => setTitulo(e.target.value)} maxLength={120} required />
                    <textarea className='sugestoes_form_textarea' placeholder='Descreva sua sugestão em detalhes (opcional)'
                        value={descricao} onChange={e => setDescricao(e.target.value)} rows={3} />
                    <button className='sugestoes_btn_enviar' type='submit' disabled={sending}>
                        {sending ? 'Enviando...' : 'Enviar sugestão'}
                    </button>
                </form>
            )}

            {loading ? (
                <div className='sugestoes_loading'>Carregando...</div>
            ) : sugestoes.length === 0 ? (
                <div className='sugestoes_empty'>Nenhuma sugestão ainda. Seja o primeiro!</div>
            ) : (
                <div className='sugestoes_list'>
                    {sugestoes.map(s => (
                        <SugestaoCard key={s.id} s={s} onVotar={votar} onResponder={responder} />
                    ))}
                </div>
            )}
        </div>
    )
}

export default Sugestoes
