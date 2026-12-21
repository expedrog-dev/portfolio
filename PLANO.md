# PLANO: reforma 2027 do portfólio (parte do Antigravity)

## Objetivo
Levar o resto do site para o visual novo (Direção C), que já está pronto na home (`index.html`) e no estudo de caso do Pulso (`projetos/pulso.html`). Essas duas páginas são o **modelo**: copie a estrutura delas, não invente outra.

## Contexto
- Site estático (HTML, CSS e JS puros) no GitHub Pages. Sem framework, sem build obrigatório.
- Branch: `reforma-2027`. **Nunca** faça merge na `main`, nunca dê `git push`.
- Estilos novos: `assets/css/site.css` (tokens: `--ink`, `--paper`, `--wine`, `--wine-soft`, `--navy`, `--blue-soft`; fontes Geist e Geist Mono).
- Scripts novos: `assets/js/site.js` (barra sólida ao rolar, índice lateral com `aria-current`, vídeos com carregamento sob demanda, abas, botão do currículo, copiar e-mail). Ele só age se o elemento existir na página.
- Estilos e scripts antigos: `style.css` e `script.js`. Ainda usados por 8 páginas (lista abaixo). Só apague quando nenhuma página usar mais.
- Teste local: `python3 -m http.server 4173` na raiz do projeto e abra `http://localhost:4173`.

### Peças prontas para reaproveitar (classes do `site.css`)
| Peça | Onde ver |
|---|---|
| Barra superior `.bar` + `.brand` + `.nav` | qualquer página nova |
| Abertura escura do estudo de caso `.cs-hero` + `.back` + `.cs-meta` | `projetos/pulso.html` |
| Corpo claro com índice lateral `.light` + `.split` + `.index` | `projetos/pulso.html` |
| Seções `.cs-section`, `.cs-text`, `.cs-list`, `.metrics` | `projetos/pulso.html` |
| Link "Próximo projeto" `.next-project` | `projetos/pulso.html` |
| Contato `.contact` + `.channels` + `.foot` + `.toast` | fim de `index.html` |

## Regras que não podem quebrar
1. **Não mexa** em `projetos/pulso.html`, `projetos/pulso.js` nem nos IDs que o `pulso.js` usa. O modo demonstração e o tour precisam continuar funcionando.
2. **Não invente** números, depoimentos, clientes, prazos ou resultados. Use só os textos que já estão nas páginas antigas ou neste plano. Se faltar informação, deixe um comentário `<!-- FALTA: ... -->` e anote no `RELATORIO.md`.
3. **Não inclua** o Braço Robótico nem a Torre de Hanói em lugar nenhum.
4. **Não mencione IA** em O Tirano, LogicLab e Peônia Decor (decisão do Pedro, por enquanto). Pulso, Ara e o próprio portfólio podem citar Claude Code e Antigravity.
5. Nada de idade do Pedro nem de Apple Developer Academy.
6. Nenhum estilo inline (`style="..."`). Nenhum elemento torto, solto ou com rotação: tudo alinhado à grade.
7. Termo técnico em inglês ganha tradução entre parênteses na primeira vez que aparece.
8. Nenhuma senha, chave ou token no código. Não publique telefone pessoal.
9. Um commit pequeno por passo, no padrão `feat:`, `fix:` ou `refactor:`.

## Passos
1. **O Tirano** (`projetos/o-tirano.html`): refazer no modelo do Pulso (abertura escura com imagem `assets/images/tirano-tebas.png`, corpo claro com índice: Referência, Decisão, Resultado, Créditos). Reaproveitar os textos atuais. **Remover as duas frases sobre ChatGPT** (linhas com "ChatGPT"). Créditos: "Programação e direção: Pedro. Mapas: Maria." Botão "Jogar no itch.io" → `https://expedro-dev.itch.io/o-tirano`.
2. **Ara** (`projetos/ara.html`): mesmo modelo, status "Em evolução". Fatos que podem ser usados: organizador pessoal gratuito e offline (agenda, finanças, saúde, estudos); PWA (app instalado pelo navegador) para iPhone, iPad e Mac; React 19 + TypeScript + Vite; dados no aparelho com Dexie; conta e sincronização com MongoDB Atlas + Vercel; testes com Vitest e Playwright; feito com Claude Code e Antigravity, revisado pelo Pedro.
3. **LanguageHub** (criar `projetos/languagehub.html`): estudo de caso curto. Fatos: plataforma de revisão de inglês com flashcards, revisão espaçada, quizzes, contas e progresso salvo; funções na Vercel + MongoDB Atlas; trabalho em grupo (Giovanna, Christian, Ashley, Otávio e Pedro); parte do Pedro: planejamento e desenvolvimento de todo o design. Link: `https://languagehub-kappa.vercel.app/`. Imagem: `assets/images/capas/languagehub.jpg`.
4. **Teo's Doces** (criar `projetos/teos-doces.html`): estudo de caso curto. Fatos: site de uma confeitaria, primeiro cliente do Pedro como freelance (outubro de 2026); cardápio, sacola e pedido pelo WhatsApp; área de administrador; integração com Google Planilhas; Next.js + TypeScript, Supabase, Mercado Pago (Pix e cartão), cálculo de distância pela rua e mapa OpenStreetMap; hospedado no Netlify. Link: `https://teosdoces.com.br`. Imagem: `assets/images/capas/teos.jpg`. **Não** use capturas do cardápio antigo (mostram telefone pessoal).
5. **Ligar as páginas**: na home, trocar o botão de LanguageHub e de Teo's para "Estudo de caso" (apontando para as páginas novas) e manter o link do site como segundo botão `.btn-line`. Na sequência "Próximo projeto": Pulso → LanguageHub → Teo's Doces → O Tirano → Ara → Pulso.
6. **Pedro Hand** (`projetos/fonte-autoral.html`), **LogicLab** (`projetos/quiz-logica.html`), **Robótica** (`projetos/robotica-iot.html`) e **Portfólio web** (`projetos/portfolio-web.html`): passar para o visual novo em versão simples (abertura `.cs-hero` + corpo `.light` com `.cs-section`). Em LogicLab, **remover o parágrafo sobre ChatGPT/Codex** e manter o crédito da Gaby (Gabryella Cortes). Em Portfólio web, trocar "ChatGPT/Codex" pela verdade atual: Claude Code e Antigravity, com direção e revisão do Pedro.
7. **Coleção** (`colecao.html`) e **Certificados** (`certificados.html`): visual novo. Na Coleção, reescrever o bloco "Uso de inteligência artificial" para: textos revisados com apoio de IA; código do site com Claude Code e Antigravity, revisado pelo Pedro; fotografias originais sem IA; mapas do jogo desenhados pela Maria. **Sem citar O Tirano** no bloco.
8. **Limpeza**: quando nenhuma página usar mais `style.css` e `script.js`, apagar os dois e tirar do `build.py`. Atualizar a lista do `build.py` se criou arquivos novos fora das pastas já copiadas.
9. **README.md**: reescrever curto (o que é, como rodar local, estrutura de pastas). O README atual está desatualizado.

## Fora do escopo
- `projetos/pulso.html`, `projetos/pulso.js`, `projetos/pulso.css`.
- Pasta `logiclab/` (é o app em si, não a página do portfólio).
- Vídeos dos projetos (os `data-src` vazios continuam vazios; os roteiros estão em outro arquivo).
- Currículo em PDF (o Pedro coloca depois em `assets/docs/curriculo-pedro-garcia.pdf`; o botão liga sozinho).
- Qualquer push, merge ou publicação.

## Critérios de pronto
- Toda página abre sem erro no console (fora o 404 do currículo, que é esperado até o PDF existir, e o bloqueio do iframe do Pulso no localhost).
- Em 375, 768 e 1440 px: `document.documentElement.scrollWidth === innerWidth` em todas as páginas.
- Dá para navegar tudo com Tab, com foco visível, e as imagens têm `alt` que descreve o conteúdo.
- Com "reduzir movimento" ligado, nada anima.
- Todos os links internos respondem 200 e os externos abrem o site certo.
- `grep -ri "chatgpt\|codex" projetos/o-tirano.html projetos/quiz-logica.html` não encontra nada.
- `grep -ri "hanói\|braço" .` não encontra nada nas páginas.
- O tour do Pulso abre, avança e fecha como antes.
- `RELATORIO.md` na raiz: o que foi feito por passo, commits, e tudo que ficou como `FALTA`.
