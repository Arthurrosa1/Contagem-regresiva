# ✈️ Contagem regressiva

Projeto pessoal: uma página simples que faz a contagem regressiva para a minha viagem, marcada para **10 de setembro de 2027 às 08:25** (horário de Brasília).

## O que tem na página

- Contagem de semanas, dias, horas, minutos e segundos no estilo de painel de aeroporto
- Visual de cartão de embarque, com portão, assentos (46A e 46B) e horário de embarque
- Céu animado com nuvens e um avião cruzando a tela
- Barra de rota que mostra quanto do caminho até a viagem já foi percorrido
- Mensagens que mudam conforme a data se aproxima
- Layout que se adapta ao celular
- Modo dark 

## Como usar

Não precisa instalar nada: é só abrir o `index.html` no navegador.

## Como mudar a data

A data e o horário ficam no começo do `script.js`:

```js
const TARGET = new Date("2027-09-10T08:25:00-03:00");
```

O `-03:00` é o fuso de Brasília. É só mudar aqui: a página preenche sozinha a data do destino e o campo "EMBARQUE" a partir dela.

## Arquivos

- `index.html`: estrutura da página
- `style.css`: visual e animações
- `script.js`: lógica da contagem
