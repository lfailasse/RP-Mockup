const PEER_GROUPS = [
    new Set(['CER CAMPO GRANDE', 'HMRF']),
]

const ALIAS_GROUPS = {
    'MATERNIDADES': new Set(['HMFM', 'HMCD', 'HMAF', 'HMHP', 'HMLD']),
}

export function sameProjectGroup(a, b) {
    if (!a || !b) return false
    if (a === b) return true
    for (const group of PEER_GROUPS) {
        if (group.has(a) && group.has(b)) return true
    }
    if (ALIAS_GROUPS[a]?.has(b)) return true
    if (ALIAS_GROUPS[b]?.has(a)) return true
    return false
}
