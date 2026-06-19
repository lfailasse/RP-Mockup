import { useEffect, useRef, useCallback } from 'react'
import SockJS from 'sockjs-client'
import { Client } from '@stomp/stompjs'

export function useWebSocket({ token, department, onMessage, onNewChamado }) {
    const clientRef = useRef(null)
    const subscribesRef = useRef({})
    const connectedRef = useRef(false)
    const pendingRef = useRef([])
    const onMessageRef = useRef(onMessage)
    const onNewChamadoRef = useRef(onNewChamado)

    useEffect(() => { onMessageRef.current = onMessage }, [onMessage])
    useEffect(() => { onNewChamadoRef.current = onNewChamado }, [onNewChamado])

    const doSubscribe = useCallback((chamadoId) => {
        if (subscribesRef.current[chamadoId] || !clientRef.current) return
        const sub = clientRef.current.subscribe(`/topic/chamados/${chamadoId}`, (msg) => {
            const data = JSON.parse(msg.body)
            onMessageRef.current(chamadoId, data)
        })
        subscribesRef.current[chamadoId] = sub
    }, [])

    const subscribe = useCallback((chamadoId) => {
        if (subscribesRef.current[chamadoId]) return
        if (!connectedRef.current) {
            if (!pendingRef.current.includes(chamadoId)) {
                pendingRef.current.push(chamadoId)
            }
            return
        }
        doSubscribe(chamadoId)
    }, [doSubscribe])

    const unsubscribe = useCallback((chamadoId) => {
        if (subscribesRef.current[chamadoId]) {
            subscribesRef.current[chamadoId].unsubscribe()
            delete subscribesRef.current[chamadoId]
        }
    }, [])

    const sendMessage = useCallback((chamadoId, username, userName, conteudo) => {
        if (clientRef.current && connectedRef.current) {
            clientRef.current.publish({
                destination: `/app/chamados/${chamadoId}/msg`,
                body: JSON.stringify({ username, userName, conteudo })
            })
        }
    }, [])

    useEffect(() => {
        if (!token) return

        const client = new Client({
            webSocketFactory: () => new SockJS(`${process.env.REACT_APP_WS_URL || 'http://localhost:8080'}/ws-chamados`),
            connectHeaders: { Authorization: `Bearer ${token}` },
            reconnectDelay: 5000,
            onConnect: () => {
                connectedRef.current = true
                clientRef.current = client

                if (department) {
                    client.subscribe(`/topic/setor/${department}`, (msg) => {
                        const chamado = JSON.parse(msg.body)
                        if (onNewChamadoRef.current) onNewChamadoRef.current(chamado)
                    })
                }

                pendingRef.current.forEach(id => doSubscribe(id))
                pendingRef.current = []
            },
            onDisconnect: () => {
                connectedRef.current = false
            },
            onStompError: (frame) => {
                console.error('Erro STOMP:', frame)
            }
        })

        client.activate()
        clientRef.current = client

        return () => {
            Object.values(subscribesRef.current).forEach(sub => sub.unsubscribe())
            client.deactivate()
        }
    }, [token, department])

    return { subscribe, unsubscribe, sendMessage }
}
