# Tabernáculo

App de discipulado da Igreja de Cristo no Brasil em Cidade Verde. São 17 encontros em cinco estações, com cartão de embarque, anotações, insígnias, estante de leitura e diploma.

Feito em React 19 com Vite. Não usa roteador nem biblioteca de componentes.

## Rodar

Precisa do Node 22 ou mais novo.

```bash
npm install
npm run dev       # desenvolvimento
npm run lint      # confere o código
npm run build     # gera a pasta dist
npm run preview   # abre a dist
```

Sem banco de dados, o app abre em **modo local**: o conteúdo vem de `src/dados` e o que a pessoa escreve fica só naquele navegador. Para ver as telas do discipulador, copie `.env.example` para `.env.local`, troque para `VITE_PAPEL=discipulador` e reinicie.

> O modo local serve para desenvolver e demonstrar. `VITE_PAPEL` não é controle de acesso.

## O que falta para receber a turma

1. **Login.** A tela de entrada é uma prévia: não confere nem guarda senha. A ideia é ligar à conta do ICCV Eventos.
2. **Banco de dados.** Sem ele, o discipulador não vê o que os alunos escrevem, e as anotações não passam de um aparelho para outro.
3. **Hospedagem.** O `build` gera arquivos estáticos com caminhos relativos e serve em qualquer hospedagem estática.

As respostas dos alunos são pessoais e podem ser de menores de idade. Nunca coloque dados reais no código nem neste repositório, que é público.

## Estrutura

| Pasta | O que tem |
| --- | --- |
| `src/telas` | Cada endereço do app: início, encontro, registros, turma, diploma, entrada |
| `src/secoes` | As partes da página inicial, na ordem em que aparecem |
| `src/componentes` | Peças usadas em mais de uma tela |
| `src/dialogos` | Janelas: livro, "Calma!", festa |
| `src/hooks`, `src/lib` | Comportamentos e regras (datas, trilha, leitura, jornada) |
| `src/contexto` | Estado do app e salvamento da jornada |
| `src/dados` | Conteúdo inicial e a ligação com o banco |
| `src/estilos` | CSS por assunto, carregado na ordem do número |

A navegação usa o `#` do endereço: `#inicio`, `#encontro-e11`, `#registros`, `#turma`, `#diploma`, `#entrar`.

## Ligar um banco

Só `src/dados/fonte.js` sabe de onde vêm os dados. Crie um arquivo com o mesmo formato de `fonteLocal.js` e devolva-o em `abrirFonte()`:

```js
{
  db: {
    doc(caminho)     // .onSnapshot(aoMudar, aoFalhar) .set(dados) .update(campos) .delete()
    collection(nome) // .onSnapshot(aoMudar, aoFalhar)
  },
  usuario: {
    id(),            // Promise com o id de quem entrou
    canEdit(),       // Promise com true para o discipulador
    profiles(ids),   // Promise com { [id]: { name } }
  },
}
```

`onSnapshot` devolve a função que para de ouvir. `aoMudar` recebe `{ exists, data(), metadata }` em um documento e `{ docs: [{ id, data() }] }` em uma coleção. `set`, `update` e `delete` devolvem uma Promise que precisa falhar quando o banco não gravar, porque é assim que o app sabe que deve guardar o texto no aparelho.

### Coleções e regras de acesso

O servidor precisa garantir estas regras. Esconder um botão na tela não protege os dados.

| Caminho | Conteúdo | Ler | Escrever |
| --- | --- | --- | --- |
| `trilha/config` | Turma, local, horário e estações | todos | discipulador |
| `encontros/{id}` | Conteúdo de cada encontro | todos | discipulador |
| `jornada/{pessoa}` | Anotações, leitura, foto e rasgos do cartão | a própria pessoa e o discipulador | a própria pessoa e o discipulador |
| `acomp/{pessoa}` | Acompanhamento do discipulador | discipulador | discipulador |
| `preparo/{encontro}` | Preparo do discipulador | discipulador | discipulador |

Campos de `jornada/{pessoa}`: `e` (por encontro: `nota`, `oracao`, `feito`, `t`), `l` (por livro: `st`, `pag`, `tot`, `nota`, `res`, `fr`, `log`), `r` (cartões rasgados), `foto` (JPEG pequeno em base64) e `t` (última mudança).

### Como a jornada é salva

O texto vai primeiro para o aparelho e só sai de lá quando o banco confirma. Se a gravação falhar, o app avisa e tenta de novo ao abrir ou quando a internet volta. Se dois aparelhos mexerem no mesmo encontro, vale o texto mais novo.

## Dentro do Claude

Se a página existir como artifact do Claude, `fonte.js` usa o banco e a conta de lá (`window.claude`). Fora dele, esse trecho não tem efeito.

## Imagens

Ainda há artes sem autoria confirmada em `src/assets`. Confira a autoria e a licença antes de reutilizá-las em outro lugar.
