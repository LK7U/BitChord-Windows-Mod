# Código-fonte das modificações

Patches e arquivos modificados aplicados ao BitChord para gerar o build v2.7.7.

## Ordem de aplicação

`v22` → `v23` → `v24` → `v25` → `v26` → `v27` → `v271` → `v272` → `v273` → `v274` → `v275` → `v276` → `v277`

Cada pasta contém os scripts (`build.cjs`, `base.cjs`, `edit.txt`, `tail.txt`, `verify.cjs`, etc.) e os arquivos alterados resultantes (`main.cjs`, `index.html`, `LyricsPanel-*.js`, ...).

O ponto de partida é o `app.asar` do projeto original (https://github.com/kushagrasinghx/BitChord). `v277/verify.cjs` valida a integridade do asar resultante.

Modelos de tradução (`model.bin`, `lex.bin`, `bergamot-translator-worker.wasm`) vêm do upstream e não são redistribuídos neste diretório.

Os ajustes de desempenho/privacidade em `desktop-fixes/` são os fontes TypeScript alterados em `web/desktop/src/` (`memory.ts`, `storage.ts` e `memory.test.ts`).

## Conferência do pacote r2

Na raiz do repositório, use `node tools/verify-release.cjs "caminho-da-pasta-extraída"`. O verificador confere o hash do cabeçalho ASAR incorporado no executável, as entradas do ASAR com metadados de integridade e os nove arquivos dos modelos locais. O pacote inclui o código e os avisos do tradutor em `resources/bc-lyrics-v25/`.
