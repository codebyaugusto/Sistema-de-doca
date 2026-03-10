const PORTARIA_INFO_KEY = "portaria_info_v1"
const TOTAL_DOCAS = 3
const STORAGE_KEY = "painel_docas_v3"

const dockGrid = document.getElementById("dockGrid")

const countLivreEl = document.getElementById("countLivre")
const countLiberacaoEl = document.getElementById("countLiberacao")
const countOcupadoEl = document.getElementById("countOcupado")

const resetGeralBtn = document.getElementById("resetGeral")
const resetPortariaBtn = document.getElementById("resetPortaria")

let docas = []
let portariaInfo = {}

function iniciarDocas(){
    docas = []
    for(let i = 1; i <= TOTAL_DOCAS; i++){
        docas.push({
            id: i,
            status: "livre",
            startedAt: null
        })
    }
}

function salvarEstado(){
    localStorage.setItem(STORAGE_KEY, JSON.stringify({docas}))
}

function carregarEstado(){
    const salvo = localStorage.getItem(STORAGE_KEY)
    if(!salvo){
        iniciarDocas()
        return
    }

    try{
        const dados = JSON.parse(salvo)
        if(Array.isArray(dados.docas)){
            docas = dados.docas
        }else{
            iniciarDocas()
        }
    }catch{
        iniciarDocas()
    }
}

function carregarPortariaInfo(){
    const salvo = localStorage.getItem(PORTARIA_INFO_KEY)
    if(!salvo){
        portariaInfo = {}
        return
    }

    try{
        const dados = JSON.parse(salvo)
        if(dados && typeof dados === "object"){
            portariaInfo = dados
        }else{
            portariaInfo = {}
        }
    }catch{
        portariaInfo = {}
    }
}

function formatarTempo(segundos){
    const mins = Math.floor(segundos / 60).toString().padStart(2, "0")
    const secs = Math.floor(segundos % 60).toString().padStart(2, "0")
    return `${mins}:${secs}`
}

function segundosDecorridos(doca){
    if(doca.status === "livre" || !doca.startedAt){
        return 0
    }
    return Math.floor((Date.now() - doca.startedAt) / 1000)
}

function definirStatus(id, status){
    const doca = docas.find(d => d.id === id)
    if(!doca) return

    doca.status = status

    if(status === "livre"){
        doca.startedAt = null
    }else if(!doca.startedAt){
        doca.startedAt = Date.now()
    }

    salvarEstado()
    render()
}

function atualizarResumo(){
    const livres = docas.filter(d => d.status === "livre").length
    const liberacao = docas.filter(d => d.status === "liberacao").length
    const ocupado = docas.filter(d => d.status === "ocupado").length

    countLivreEl.textContent = livres
    countLiberacaoEl.textContent = liberacao
    countOcupadoEl.textContent = ocupado
}

function criarBotaoStatus(texto, classe, onClick){
    const btn = document.createElement("button")
    btn.textContent = texto
    btn.className = classe
    btn.type = "button"
    btn.onclick = onClick
    return btn
}

function criarInfoPortaria(docaId){
    const info = portariaInfo[String(docaId)]
    const wrap = document.createElement("div")
    wrap.className = "dock-info"

    if(!info){
        wrap.textContent = "Sem dados da portaria"
        return wrap
    }

    const empresa = document.createElement("div")
    empresa.textContent = `Empresa: ${info.empresa || "-"}`

    const carga = document.createElement("div")
    carga.textContent = `Carga: ${info.carga || "-"}`

    const placa = document.createElement("div")
    placa.textContent = `Placa: ${info.placa || "-"}`

    wrap.appendChild(empresa)
    wrap.appendChild(carga)
    wrap.appendChild(placa)

    return wrap
}

function criarCartaoDoca(doca){
    const secs = segundosDecorridos(doca)

    const card = document.createElement("div")
    card.className = "dock"

    const header = document.createElement("div")
    header.className = `dock-header status-${doca.status}`
    header.textContent = doca.id

    const time = document.createElement("div")
    time.className = "timer"
    time.textContent = formatarTempo(secs)

    const info = criarInfoPortaria(doca.id)

    const actions = document.createElement("div")
    actions.className = "dock-actions"

    const liberadoBtn = criarBotaoStatus("Liberado", "liberado", () => definirStatus(doca.id, "livre"))
    const emLiberacaoBtn = criarBotaoStatus("Em Liberação", "emLiberado", () => definirStatus(doca.id, "liberacao"))
    const ocupadoBtn = criarBotaoStatus("Ocupado", "ocupado", () => definirStatus(doca.id, "ocupado"))

    actions.appendChild(liberadoBtn)
    actions.appendChild(emLiberacaoBtn)
    actions.appendChild(ocupadoBtn)

    card.appendChild(header)
    card.appendChild(time)
    card.appendChild(info)
    card.appendChild(actions)

    return card
}

function render(){
    carregarPortariaInfo()
    dockGrid.innerHTML = ""
    docas.forEach(doca => {
        dockGrid.appendChild(criarCartaoDoca(doca))
    })
    atualizarResumo()
}

function limparDadosPortaria(){
    if(!confirm("Deseja limpar os dados da portaria?")) return
    localStorage.removeItem(PORTARIA_INFO_KEY)
    render()
}

function resetarTudo(){
    if(!confirm("Deseja resetar todas as docas?")) return
    docas.forEach(d => {
        d.status = "livre"
        d.startedAt = null
    })
    salvarEstado()
    render()
}

resetPortariaBtn.addEventListener("click", limparDadosPortaria)
resetGeralBtn.addEventListener("click", resetarTudo)

carregarEstado()
render()

setInterval(render, 1000)
