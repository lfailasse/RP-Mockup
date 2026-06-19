const s = {
    dialog: {
        width: 'min(90%, 1080px)', height: '92vh', border: 'none', borderRadius: '12px',
        padding: 0, background: '#151926', boxShadow: '0 24px 64px rgba(0,0,0,0.7)',
        color: 'white',
    },
    inner: { display: 'flex', flexDirection: 'column', height: '100%', overflow: 'hidden' },
    header: {
        padding: '11px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)',
        background: 'rgba(255,255,255,0.03)', flexShrink: 0,
        fontSize: 12, fontWeight: 600, color: 'rgba(255,255,255,0.5)', letterSpacing: '0.6px',
    },
    form: { display: 'flex', flexDirection: 'column', flex: 1, overflow: 'hidden', minHeight: 0 },
    body: { display: 'grid', gridTemplateColumns: '1fr 1fr', flex: 1, overflow: 'hidden', minHeight: 0 },
    col: { padding: '14px 18px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 7 },
    sectionTitle: {
        fontSize: 10, fontWeight: 700, letterSpacing: '0.9px', textTransform: 'uppercase',
        color: 'rgba(255,255,255,0.35)', marginBottom: 2,
    },
    row: { display: 'flex', alignItems: 'center', gap: 8 },
    lbl: { width: '44%', fontSize: 12, color: 'rgba(255,255,255,0.6)', flexShrink: 0 },
    input: {
        flex: 1, background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.14)',
        borderRadius: 6, color: 'white', fontSize: 12, padding: '4px 8px', outline: 'none',
        boxSizing: 'border-box', width: '100%',
    },
    inputReadonly: {
        flex: 1, background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.07)',
        borderRadius: 6, color: 'rgba(255,255,255,0.3)', fontSize: 12, padding: '4px 8px',
        outline: 'none', boxSizing: 'border-box', width: '100%',
    },
    divider: { borderTop: '1px solid rgba(255,255,255,0.08)', margin: '2px 0' },
    payment: {
        padding: '10px 18px', borderTop: '1px solid rgba(255,255,255,0.08)',
        background: 'rgba(255,255,255,0.02)', flexShrink: 0,
    },
    paymentRow: { display: 'flex', flexWrap: 'wrap', gap: '6px 14px', marginTop: 6, alignItems: 'center' },
    paymentLbl: { fontSize: 12, color: 'rgba(255,255,255,0.5)' },
    paymentInput: {
        background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.14)',
        borderRadius: 6, color: 'white', fontSize: 12, padding: '3px 8px', outline: 'none', width: 160,
    },
    footer: {
        padding: '10px 20px', borderTop: '1px solid rgba(255,255,255,0.08)',
        display: 'flex', justifyContent: 'center',
        background: 'rgba(255,255,255,0.02)', flexShrink: 0,
    },
    submit: {
        background: 'rgba(0,138,131,0.3)', border: '1px solid rgba(0,180,170,0.4)',
        color: 'rgba(0,220,210,0.9)', fontSize: 13, fontWeight: 600, padding: '6px 36px',
        borderRadius: 8, cursor: 'pointer', letterSpacing: '0.3px',
    },
    itemsHeader: { display: 'flex', gap: 8, justifyContent: 'center', marginBottom: 8 },
    itemBtn: {
        background: 'rgba(255,255,255,0.07)', border: '1px solid rgba(255,255,255,0.14)',
        borderRadius: 6, color: 'rgba(255,255,255,0.75)', fontSize: 12, padding: '3px 12px', cursor: 'pointer',
    },
    itemRow: { display: 'flex', gap: 6, marginBottom: 5 },
    rateioGrid: {
        display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(130px, 1fr))',
        gap: '5px 10px', marginTop: 6,
    },
    rateioLabel: { display: 'flex', alignItems: 'center', gap: 5, fontSize: 12, color: 'rgba(255,255,255,0.8)', cursor: 'pointer', userSelect: 'none' },
}

const optionStyle = { background: '#006b65' }

export function RPEditModal({
    editRP,
    editFavorecido, LoadingDoc, Favorecidos, Projetos,
    currentCenc, currentRubrica, currentClasseFinanceira,
    currentFP, selectedRubrica, selectedCFinanceira, SelectedCenC,
    rateioEditCC, setRateioEditCC,
    editDataRP, editRPProject, editRPCentrodeCustos, editRPRubrica, editRPClasseFinanceira,
    editDataRPItems, sendEditRP, addItems, delItems, onFavorecidoChange,
    setCurrentFP, setEditFavorecido,
}) {
    return (
        <dialog id='rpedit' style={s.dialog}>
          <style>{`
            #rpedit .rpedit_scroll::-webkit-scrollbar { width: 5px; }
            #rpedit .rpedit_scroll::-webkit-scrollbar-track { background: #2a2a2a; border-radius: 4px; }
            #rpedit .rpedit_scroll::-webkit-scrollbar-thumb { background: #555; border-radius: 4px; }
            #rpedit .rpedit_scroll::-webkit-scrollbar-thumb:hover { background: #777; }
          `}</style>
          <div style={s.inner}>
            <div style={s.header}>{editRP?.id}</div>

            <form onSubmit={(e) => sendEditRP(e, editRP?.id)} style={s.form}>
                <div style={s.body}>

                    <div className='rpedit_scroll' style={{ ...s.col, borderRight: '1px solid rgba(255,255,255,0.08)' }}>
                        <span style={s.sectionTitle}>Dados da RP</span>

                        <div style={s.row}>
                            <label style={s.lbl}>Favorecido</label>
                            <select id='favorecido' onChange={onFavorecidoChange} key={editRP?.favorecido} style={s.input}>
                                <option hidden>{editRP?.favorecido}</option>
                                {Favorecidos?.sort((a, b) => a.name.localeCompare(b.name)).map(fav => (
                                    <option key={fav.document} value={fav.document} style={optionStyle}>{fav.name}</option>
                                ))}
                            </select>
                        </div>

                        <div style={s.row}>
                            <label style={s.lbl}>Documento</label>
                            {LoadingDoc
                                ? <input readOnly id='documento' key={editRP?.documento} style={s.inputReadonly} defaultValue='Carregando...' />
                                : <input readOnly id='documento' onChange={editDataRP} key={editRP?.documento} style={s.inputReadonly} defaultValue={editRP?.documento} />
                            }
                        </div>

                        <div style={s.row}>
                            <label style={s.lbl}>Data de pagamento</label>
                            <input id='datapagamento' onChange={editDataRP} key={editRP?.datapagamento} style={s.input} defaultValue={editRP?.datapagamento} />
                        </div>

                        <div style={s.row}>
                            <label style={s.lbl}>Nota fiscal</label>
                            <input id='notafiscal' onChange={editDataRP} key={editRP?.notafiscal} style={s.input} defaultValue={editRP?.notafiscal} />
                        </div>

                        <div style={s.divider} />

                        <div style={s.row}>
                            <label style={s.lbl}>Projeto</label>
                            <select id='projeto' onChange={editRPProject} key={editRP?.projeto?.id} defaultValue={editRP?.projeto?.id} style={s.input}>
                                {Projetos?.sort((a, b) => a.name.localeCompare(b.name)).map(proj => (
                                    <option key={proj.id} value={proj.id} style={optionStyle}>{proj.name}</option>
                                ))}
                            </select>
                        </div>

                        <div style={s.row}>
                            <label style={s.lbl}>Centro de custos</label>
                            <select id='centrodecustos' onChange={editRPCentrodeCustos} key={editRP?.centrodecustos?.id} style={s.input} value={SelectedCenC?.id}>
                                {currentCenc?.map(cenc => (
                                    <option key={cenc.id} value={cenc.id} style={optionStyle}>{cenc.name}</option>
                                ))}
                            </select>
                        </div>

                        {(SelectedCenC?.name === 'RATEIO' || editRP?.centrodecustos?.name === 'RATEIO') && (
                            <div style={{ marginTop: 2 }}>
                                <span style={{ ...s.sectionTitle, marginBottom: 4, display: 'block' }}>Centros do rateio</span>
                                <div style={s.rateioGrid}>
                                    {currentCenc?.filter(c => c.name !== 'RATEIO').map(c => (
                                        <label key={c.id} style={s.rateioLabel}>
                                            <input
                                                type='checkbox'
                                                style={{ accentColor: 'rgba(100,181,246,0.9)', cursor: 'pointer' }}
                                                checked={rateioEditCC.some(r => r.id === c.id)}
                                                onChange={(e) => setRateioEditCC(prev =>
                                                    e.target.checked ? [...prev, c] : prev.filter(r => r.id !== c.id)
                                                )}
                                            />
                                            {c.name}
                                        </label>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div style={s.divider} />

                        <div style={s.row}>
                            <label style={s.lbl}>Rubrica</label>
                            <select id='rubrica' onChange={editRPRubrica} key={editRP?.rubrica?.id} style={s.input} value={selectedRubrica?.id || ''}>
                                <option value=''></option>
                                {currentRubrica?.map(r => (
                                    <option key={r.id} value={r.id} style={optionStyle}>{r.name}</option>
                                ))}
                            </select>
                        </div>

                        <div style={s.row}>
                            <label style={s.lbl}>Classe Financeira</label>
                            <select id='classefinanceira' onChange={editRPClasseFinanceira} key={editRP?.classefinanceira?.id} style={s.input} value={selectedCFinanceira?.id || ''}>
                                <option value=''></option>
                                {currentClasseFinanceira?.map(cf => (
                                    <option key={cf.id} value={cf.id} style={optionStyle}>{cf.name}</option>
                                ))}
                            </select>
                        </div>

                        <div style={s.row}>
                            <label style={s.lbl}>Descrição</label>
                            <textarea id='desc' onChange={editDataRP} key={editRP?.desc} className='rpedit_scroll' style={{ ...s.input, resize: 'vertical', minHeight: 56 }} defaultValue={editRP?.desc} />
                        </div>
                    </div>

                    <div className='rpedit_scroll' style={s.col}>
                        <span style={s.sectionTitle}>Itens</span>
                        <div style={s.itemsHeader}>
                            <button type='button' style={s.itemBtn} onClick={addItems}>+ Adicionar</button>
                            {editRP?.rpitems?.length > 0 && (
                                <button type='button' style={{ ...s.itemBtn, color: 'rgba(232,88,88,0.85)' }} onClick={delItems}>Remover último</button>
                            )}
                        </div>
                        {editRP?.rpitems?.map((item, index) => (
                            <div key={index} style={s.itemRow}>
                                <input id='name' onChange={(e) => editDataRPItems(e, index)} style={{ ...s.input, flex: 1 }} defaultValue={item.name} />
                                <input id='valor' onChange={(e) => editDataRPItems(e, index)} style={{ ...s.input, flex: 'none', width: 90 }} type='number' step={0.01} defaultValue={item.valor} />
                            </div>
                        ))}
                    </div>
                </div>

                <div style={s.payment}>
                    <span style={s.sectionTitle}>Forma de Pagamento</span>
                    <div style={s.paymentRow}>
                        <select id='pagamento' onChange={(e) => { setCurrentFP(e.target.value); editDataRP(e); setEditFavorecido(prev => ({ ...prev })) }} style={{ ...s.input, flex: 'none', width: 160 }}>
                            <option style={optionStyle}>DINHEIRO</option>
                            <option style={optionStyle}>BOLETO</option>
                            <option style={optionStyle}>CRÉDITO EM C/C</option>
                            <option style={optionStyle}>PIX</option>
                        </select>

                        {currentFP === 'PIX' && (
                            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                                <label style={s.paymentLbl}>Chave PIX</label>
                                <input id='anexo' type='text' style={s.paymentInput} onChange={editDataRP} />
                            </div>
                        )}

                        {currentFP === 'CRÉDITO EM C/C' && (
                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px 12px', alignItems: 'center' }}>
                                <label style={s.paymentLbl}>Banco</label>
                                <input id='banco_n' style={{ ...s.paymentInput, width: 70 }} onChange={editDataRP} />
                                <input id='banco_nome' style={s.paymentInput} onChange={editDataRP} placeholder='Nome' />
                                <label style={s.paymentLbl}>Agência</label>
                                <input id='agencia_n' style={{ ...s.paymentInput, width: 70 }} onChange={editDataRP} />
                                <input id='agencia_nome' style={s.paymentInput} onChange={editDataRP} placeholder='Nome' />
                                <label style={s.paymentLbl}>C/C</label>
                                <input id='cc_n' style={{ ...s.paymentInput, width: 120 }} onChange={editDataRP} />
                            </div>
                        )}
                    </div>
                </div>

                <div style={s.footer}>
                    <input type='submit' value='Salvar' style={s.submit} />
                </div>
            </form>
          </div>
        </dialog>
    )
}
