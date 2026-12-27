# Project memory

## Product intent & audience

- App de hábitos/tarefas diárias estilo "streak" (ofensiva) em Expo/React Native, foco em motivação diária.
- Domínio: tarefas/metas diárias, XP por tarefa, ofensiva (streak) de dias completados, progresso percentual do dia.
- Usuário exige edições cirúrgicas: nunca recriar o projeto; alterar só o necessário preservando código existente; listar explicitamente o que NÃO pode ser tocado (layout, cores, fontes, Lottie, AsyncStorage, travas de XP, som, EAS Build).

## Brand personality & voice

- Tom energético, motivacional e direto, estilo Duolingo ("SIM, EU CONCLUÍ!", "PARABÉNS!...").
- UI em pt-BR.

## Visual design & UX direction

- Modais de feedback: confirmação para ações irreversíveis; modal de comemoração vibrante com chama pulsante ao fechar o dia (100%).
- Onboarding (~3 telas) explicando ofensiva/XP, com cadastro das primeiras metas e escolha de ícone.
- Tela Hoje: trilha de tarefas (componente tipo `HabitPath`), toque para concluir; tarefa concluída fica travada visual/interativamente. Conectores da trilha são agora curvas suaves em S via SVG (dotted cubic bezier/arcos) saindo verticalmente de um nó, varrendo lateralmente e chegando verticalmente no próximo — estilo trilha Duolingo; botões 3D e animação de conclusão preservados.
- Celebração dispara apenas no fechamento do dia na sessão (guarda contra retrigger).
- Lottie em `assets/animations/`: `gatofundo.json` (fundo da tela Hoje, LottieView absoluto, zIndex 0, opacity ~0.30, pointerEvents="none"); `gatoatemais.json` (gatinho acenando no modal de comemoração).
- Fontes Google via `useFonts` (Nunito padrão; Playfair Display, Roboto Condensed, Archivo Black, Poppins, Sevillana). Seletor de fonte na aba Aparência (carrossel, troca global em tempo real). Bitcount Grid Double removida; fallback para Nunito via AsyncStorage.
- Cabeçalho Hoje: flutuante com sombra, fogo cinza (#9CA3AF) com pendentes; vermelho (#FF4B4B) com dourado/pulsação ao completar; ofensiva em #FF9600. Cabeçalho tem zIndex 10 / elevation 6.
- Mascote "Clove" com balão de fala na tela Hoje: arraste livre 2D via gesture; balão e gatinho no mesmo container animado (shared values), sem re-render no drag; feedback de "segurado" (contorno laranja). Limites: minY abaixo do cabeçalho, maxY acima da trilha/barra inferior, laterais dentro da tela (~150px reservados ao balão); evitar `marginTop` negativo e pais com `overflow: 'hidden'`.
- Balão de fala: frases motivacionais curtas por "humor" da Clove (animada / preocupada com ofensiva / dia fechado) + falas extras por humor. **Nem todo humor tem falas extras — sempre usar fallback (frases normais) quando a tabela de extras não tiver entrada; spreads/listas podem ser `undefined`.**
- Navegação inferior minimalista: abas "Hoje" e "Calendário"; metas geridas em Configurações (Perfil, Aparência, Lembretes, Metas com "+" flutuante).
- Perfil em 2 estados: visualização bloqueada vs. edição (campos liberados, foto com câmera, "Salvar Perfil").
- Indicador de scroll flutuante nas Configurações (ChevronDown pulsante via onScroll).
- Seletor de wallpaper (Aparência): carrossel de miniaturas — Padrão, gradientes locais (`assets/images/backgrounds/`) e Galeria (expo-image-picker, quality 0.7). Aplicado só na tela Hoje via `<ImageBackground>` com véu semitransparente.
- Vinheta do wallpaper (expo-linear-gradient, pointerEvents="none"): preto rgba 0.55→0.15→transparent no topo, inverso na base, igual para claro/escuro.
- Slider "Escurecer o plano de fundo" na Aparência: intensidade em tempo real, persistida, com clamping.

## Decisions, constraints & rationale

- Tarefa concluída é permanente no dia (`completed: true`); proibido desmarcar (evita XP infinito); XP creditado uma única vez, após confirmação em modal.
- Onboarding controlado por flag no AsyncStorage; usuários com metas não o revêem.
- Persistência local via AsyncStorage (sem backend): perfil, fonte, wallpaper, intensidade do véu, posição 2D do mascote — carregados no arranque via contexto de preferências.
- Padrões aceitos: `requestComplete` via callback; celebração via effect com guarda; Lottie decorativo com pointerEvents="none"; `isDark` derivado de `useHabitData`; animações de arraste via shared values (sem setState no gesto).
- Posição do mascote: `{ x, y }` persistido com fallback seguro (re-clamp se tela mudar; dados corrompidos → centro padrão). Trilha fornece altura ao mascote via prop.
- Vinheta usa exclusivamente preto translúcido (não cor do tema).
- Nota técnica: `expo-font` atual exporta funções diretamente (sem objeto `Font`).
- **Som de vitória**: `utils/playWinSound.ts` via `expo-av`, com `try/catch`, guarda anti-duplicação e `unloadAsync`. Disparado uma vez ao abrir modal de comemoração; `stopWinSound()` ao fechar/desmontar. Áudio em `assets/sounds/win.mp3`; não alterar sem pedido explícito.
- `react-native-svg` já é dependência do projeto (usado nos conectores da trilha).
- Bugs corrigidos: erro de preview por acesso a lista de falas extras inexistente para humor "animada" (spread de `undefined`); resolução = fallback para frases normais. Ao adicionar humores, garantir entrada ou fallback em todas as tabelas de falas.

## Open questions & assumptions

- Reset da ofensiva em dias sem conclusão: inferido, não confirmado.
- Bônus de XP existe; valores exatos não confirmados.
- Sem autenticação/contas; dados puramente locais. Se houver sync/remoto, revisar regras de XP/ofensiva.
- Expansão de personalização (cores, mais animações/som) além de fontes/Lottie/wallpaper: não confirmada.
- Acesso rápido a metas fora das Configurações: não confirmado.
- Wallpaper só na tela Hoje; extensão a outras abas não confirmada.
- Frases do balão são fixas no código; personalização pelo usuário não confirmada.