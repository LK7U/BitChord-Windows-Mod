# BitChord Windows Mod — v2.7.7

> **Build modificado e não oficial.** Não afiliado, endossado nem mantido por Kushagra Singh (kushagrasinghx). O nome "BitChord" é usado apenas para identificar a obra modificada; marcas e nomes originais pertencem aos seus titulares.

**BitChord Windows Mod v2.7.7** — mantém o visual original e incorpora recursos inspirados na versão Android.

- 🎵 **Player:** recomendações, busca, áudio e transições aprimorados.
- 🌎 **Letras:** português por padrão, 133 idiomas, tradução offline e em cache, romanização e exportação em vídeo.
- 🎨 **Interface:** desfoque progressivo, animações por palavra/sílaba, rolagem automática e versão visível na janela.
- ⚡ **Correções:** fim da duplicação de painéis, artefatos gráficos, travamentos e atraso ao alternar original/tradução.

## Windows x64 · v2.7.7, pacote revisado (r2)

1. Baixe [BitChord-Windows-x64-v2.7.7-r2.zip](https://github.com/LK7U/BitChord-Windows-Mod/releases/download/v2.7.7/BitChord-Windows-x64-v2.7.7-r2.zip).
2. Extraia o ZIP inteiro em uma pasta nova e abra `BitChord.exe`. Mantenha a pasta `resources` ao lado do executável.
3. Se já baixou a primeira edição, use o novo pacote para ter os modelos locais. A versão exibida no aplicativo continua sendo v2.7.7.

O pacote inclui o mecanismo Bergamot e os modelos para traduzir letras em inglês, francês e espanhol para português sem depender do serviço de tradução. Buscar músicas e letras ainda pode exigir conexão. A tradução pode usar o serviço online antes de recorrer aos modelos locais.

### Verificação do download

No PowerShell, execute na pasta de download:

```powershell
Get-FileHash .\BitChord-Windows-x64-v2.7.7-r2.zip -Algorithm SHA256
```

SHA-256 esperado: `69250c095fdb0da96a340fb5151aad21cee3af40b3670e4d539ea97717bdcea2`

O executável não tem assinatura digital. O hash permite conferir se o download corresponde ao pacote publicado.

## Licença e origem

Distribuído sob **GPL-3.0**. Projeto original: [kushagrasinghx/BitChord](https://github.com/kushagrasinghx/BitChord) (Copyright Kushagra Singh).

Alterações, autoria e código-fonte correspondente: `NOTICE.md` e `source/`.
