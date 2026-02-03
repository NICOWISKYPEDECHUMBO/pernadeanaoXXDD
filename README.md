# Remessa → Tabela → PDF (Vite + React)

## O que faz
- Você cola linhas (TAB-separadas) no padrão:
  `GUIA  REMESSA  NOME  PROCEDIMENTO  VALOR  OPERADORA  OBS  STATUS`
- O app monta uma tabela
- Cada linha mostra **🔎** (detalhes) e **💳** (sinal de débito)
- Exporta para PDF (com opção **PDF compatível** caso emojis virem “quadradinhos”)

## Rodar local
```bash
npm install
npm run dev
```

## Build (Vercel / GitHub)
```bash
npm run build
```
A pasta de saída é `dist`.

### Vercel
- Framework: Vite
- Build Command: `npm run build`
- Output Directory: `dist`

## Observação importante
Emojis em PDF dependem do leitor (alguns não mostram).  
Por isso existe o toggle **PDF compatível (sem emojis)**.


## Node
Recomendado Node 20 (arquivo `.nvmrc`).
