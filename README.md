# Portfólio · Pedro Garcia

Portfólio de Pedro Garcia, estudante de Ciência da Computação na PUCPR (Curitiba). Projetos de front-end e design: Pulso, LanguageHub, Teo's Doces, O Tirano, Ara e outros.

No ar em <https://expedrog-dev.github.io/portfolio>.

## Rodar localmente

Sem dependências. Na pasta do projeto:

```bash
python3 -m http.server 4173
```

Depois abra <http://localhost:4173>.

Para gerar uma pasta só com os arquivos publicáveis: `python3 build.py` (sai em `dist/`).

## Estrutura

- `index.html`: home (projetos, trajetória e contato).
- `projetos/`: estudos de caso e páginas de cada projeto. O Pulso tem CSS e JS próprios (`pulso.css`, `pulso.js`) para o modo demonstração e o tour.
- `colecao.html` e `certificados.html`: fotografia, tipografia, robótica e certificados.
- `assets/css/site.css` e `assets/js/site.js`: estilos e scripts compartilhados.
- `assets/`: imagens, capas dos vídeos, fontes, ícones e certificados.
- `logiclab/`: o app LogicLab (projeto à parte, com o próprio CSS e JS).

Ao mudar `site.css` ou `site.js`, troque o número em `?v=2027-N` em todas as páginas para o navegador baixar a versão nova.

## Créditos

Conteúdo, direção e revisão: Pedro Garcia. O código do site foi escrito com Claude Code e Antigravity, com revisão do Pedro. Créditos de cada projeto estão na página dele.

## Contato

[LinkedIn](https://www.linkedin.com/in/expedrogdev) · [GitHub](https://github.com/expedrog-dev)
