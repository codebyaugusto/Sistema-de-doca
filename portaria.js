const STORAGE_KEYS = ["painel_docas_v3", "painel_docas_v2", "painel_docas_v1"]
const PORTARIA_INFO_KEY = "portaria_info_v1"
const TOTAL_DOCAS = 3

const livresEl = document.getElementById("livres")
const ocupadasEl = document.getElementById("ocupadas")
const totalEl = document.getElementById("total")
const grid = document.getElementById("gridPortaria")
const docasLivresTexto = document.getElementById("docasLivresTexto")

const form = document.getElementById("portariaForm")

let docas = []
let portariaInfo = {}

function iniciarDocasPadrao(total = TOTAL_DOCAS){
    docas = []
    for(let i = 1; i <= total; i++){
        docas.push({
            id: i,
            status: "livre",
            startedAt: null
        })
    }
}

function carregarDocas(){
    let salvo = null
    for(const key of STORAGE_KEYS){
        const item = localStorage.getItem(key)
        if(item){
            salvo = item
            break
        }
    }

    if(!salvo){
        iniciarDocasPadrao()
        return
    }

    try{
        const dados = JSON.parse(salvo)
        if(Array.isArray(dados.docas)){
            docas = dados.docas.slice(0, TOTAL_DOCAS)
            for(let i = docas.length + 1; i <= TOTAL_DOCAS; i++){
                docas.push({
                    id: i,
                    status: "livre",
                    startedAt: null
                })
            }
        }else{
            iniciarDocasPadrao()
        }
    }catch{
        iniciarDocasPadrao()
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

function salvarPortariaInfo(){
    localStorage.setItem(PORTARIA_INFO_KEY, JSON.stringify(portariaInfo))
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

function textoStatus(status){
    if(status === "livre") return "Livre"
    if(status === "liberacao") return "Em Liberação"
    return "Ocupado"
}

function classeStatus(status){
    if(status === "livre") return "livre"
    if(status === "liberacao") return "liberacao"
    return "ocupado"
}

function criarCard(doca){
    const card = document.createElement("div")
    card.className = `doca-card ${classeStatus(doca.status)}`

    const numero = document.createElement("div")
    numero.className = "doca-numero"
    numero.textContent = `Doca ${doca.id}`

    const status = document.createElement("div")
    status.className = "doca-status"
    status.textContent = textoStatus(doca.status)

    const tempo = document.createElement("div")
    tempo.className = "doca-tempo"
    tempo.textContent = formatarTempo(segundosDecorridos(doca))

    card.appendChild(numero)
    card.appendChild(status)
    card.appendChild(tempo)

    return card
}

function atualizarResumo(){
    const livres = docas.filter(d => d.status === "livre").length
    const ocupadas = docas.filter(d => d.status !== "livre").length

    livresEl.textContent = livres
    ocupadasEl.textContent = ocupadas
    totalEl.textContent = docas.length

    const livresIds = docas.filter(d => d.status === "livre").map(d => d.id)
    docasLivresTexto.textContent = livresIds.length ? livresIds.join(", ") : "-"
}

function render(){
    grid.innerHTML = ""
    docas.forEach(doca => {
        grid.appendChild(criarCard(doca))
    })
    atualizarResumo()
}

function limparEspacos(texto){
    return texto.trim().replace(/\s+/g, " ")
}

function tratarPlaca(texto){
    return texto.trim().toUpperCase()
}

form.addEventListener("submit", (event) => {
    event.preventDefault()

    const doca = document.getElementById("docaPortaria").value
    const empresa = limparEspacos(document.getElementById("empresaPortaria").value)
    const carga = limparEspacos(document.getElementById("cargaPortaria").value)
    const placa = tratarPlaca(document.getElementById("placaPortaria").value)

    if(doca === "Selecionar" || !empresa || !carga || !placa) return

    portariaInfo[String(doca)] = {
        empresa,
        carga,
        placa,
        updatedAt: Date.now()
    }

    salvarPortariaInfo()
    form.reset()
})

carregarDocas()
carregarPortariaInfo()
render()
setInterval(() => {
    carregarDocas()
    render()
}, 1000)

