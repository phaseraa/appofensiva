# Project memory

## Product intent & audience

- App de hábitos/tarefas diárias estilo "streak" (ofensiva) em Expo/React Native, com foco em motivação diária.
- Domínio: tarefas/metas diárias, XP por tarefa, ofensiva (streak) de dias completados, progresso percentual do dia.
- Usuário exige edições cirúrgicas: nunca recriar o projeto; alterar só o necessário preservando código existente.

## Brand personality & voice

- Tom energético, motivacional e direto, estilo Duolingo ("SIM, EU CONCLUÍ!", "PARABÉNS!...").
- UI em pt-BR.

## Visual design & UX direction

- Modais de feedback: confirmação para ações irreversíveis; modal de comemoração vibrante com chama pulsante ao fechar o dia (100%).
- Onboarding (~3 telas) explicando ofensiva/XP, com cadastro das primeiras metas e escolha de ícone.
- Tela Hoje: trilha de tarefas (componente tipo `HabitPath`), toque para concluir; tarefa concluída fica travada visual/interativamente.
- Celebração dispara apenas no fechamento do dia na sessão (guarda contra retrigger).
- Lottie em `assets/animations/`: `gatofundo.json` (gato animado de fundo da tela Hoje, LottieView absoluto, zIndex 0, opacity ~0.30, pointerEvents="none"); `gatoatemais.json` (gatinho acenando no modal de comemoração).
- Fontes Google via `useFonts` (Nunito padrão; Playfair Display, Roboto Condensed, Archivo Black, Poppins, Sevillana). Seletor de fonte na aba Aparência (carrossel, troca global em tempo real). Fonte Bitcount Grid Double foi removida (pacote, imports, lista); fallback para Nunito via AsyncStorage.
- Cabeçalho Hoje: ícone de fogo cinza (#9CA3AF) com pendentes; vermelho (#FF4B4B) com dourado/pulsação ao completar; número da ofensiva em #FF9600. Cabeçalho flutuante com sombra suave e borda inferior fina sobre o wallpaper.
- Navegação inferior minimalista: abas "Hoje" e "Calendário"; metas geridas em Configurações (abas internas: Perfil, Aparência, Lembretes, Metas com "+" flutuante).
- Perfil em 2 estados: visualização bloqueada (cartão compacto, "Editar Perfil") vs. edição (campos liberados, foto com ícone de câmera, "Salvar Perfil").
- Indicador de scroll flutuante nas Configurações (ChevronDown pulsante via onScroll).
- **Seletor de wallpaper (aba Aparência)**: carrossel horizontal de miniaturas — opção Padrão (fundo do tema + gatinho), gradientes locais (Amanhecer, Oceano, Floresta, Noite — PNGs em `assets/images/backgrounds/`) e Galeria ("+" via expo-image-picker, quality 0.7, sem corte).
- Aplicação do wallpaper: `<ImageBackground>` cobrindo a tela Hoje com véu semitransparente para legibilidade; outras telas mantêm fundo do tema.
- **Vinheta do wallpaper (expo-linear-gradient, pointerEvents="none")**: atualizada para degradê escuro translúcido real em ambos os temas, sem branco em nenhuma ponta — topo (abaixo do cabeçalho): rgba(0,0,0,0.55) → rgba(0,0,0,0.15) → transparent; base (acima da barra de abas): transparent → rgba(0,0,0,0.15) → rgba(0,0,0,0.55). Objetivo: profundidade escura suave nas bordas e legibilidade da trilha.
- **Slider "Escurecer o plano de fundo"** na aba Aparência: ajusta em tempo real a intensidade da camada escura sobre o wallpaper, com persistência local e clamping de valores.

## Decisions, constraints & rationale

- Tarefa concluída é permanente no dia (`completed: true`); proibido desmarcar (evita XP infinito); XP creditado uma única vez, após confirmação em modal.
- Onboarding controlado por flag no AsyncStorage; usuários com metas não o revêem.
- Persistência local via AsyncStorage (sem backend): perfil, fonte, wallpaper e intensidade do véu, carregados no arranque (`_layout.tsx`/`App.tsx`) via contexto de preferências.
- Metas nas Configurações por escolha do usuário; bloqueio do perfil é estado de UI.
- Padrões aceitos: completar tarefa via callback (`requestComplete`); celebração via effect com guarda; Lottie decorativo com pointerEvents="none" e camadas por zIndex; `isDark` derivado do hook `useHabitData`.
- Preferência de legibilidade: vinheta do wallpaper usa exclusivamente preto translúcido (não cor do tema), válida para claro e escuro.
- Wallpapers do catálogo foram gerados localmente em gradiente; escolha do usuário prevalece sobre o gatinho animado apenas na tela Hoje.
- Nota técnica: na versão atual do `expo-font`, funções exportadas diretamente (sem objeto `Font`).

## Open questions & assumptions

- Reset da ofensiva em dias sem conclusão: inferido, não confirmado.
- Bônus de XP existe; valores exatos não confirmados.
- Sem autenticação/contas; dados puramente locais. Se houver sync/remoto, revisar regras de XP/ofensiva.
- Não confirmado se haverá expansão de personalização (cores, mais animações) além de fontes/Lottie/wallpaper.
- Não confirmado se haverá acesso rápido a metas fora das Configurações.
- Wallpaper aplica-se apenas à tela Hoje; não confirmado se o usuário deseja estendê-lo a outras abas.