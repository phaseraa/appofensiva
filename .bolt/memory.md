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
- Fontes Google via `useFonts` (Nunito padrão; Playfair Display, Roboto Condensed, Archivo Black, Poppins, Sevillana). Seletor de fonte na aba Aparência (carrossel, troca global em tempo real). Fonte Bitcount Grid Double removida do projeto; fallback automático para Nunito.
- Cabeçalho Hoje: fogo cinza (#9CA3AF) com pendentes; vermelho (#FF4B4B) com dourado/pulsação ao completar; número da ofensiva em #FF9600. Cabeçalho flutuante com sombra suave e borda inferior fina sobre o wallpaper.
- Navegação inferior minimalista: abas "Hoje" e "Calendário"; metas geridas dentro de Configurações (abas internas: Perfil, Aparência, Lembretes, Metas com "+" flutuante).
- Perfil em 2 estados: visualização bloqueada vs. edição (campos liberados, foto editável, botão "Salvar Perfil").
- Indicador de scroll flutuante nas Configurações (ChevronDown pulsante via onScroll).
- **Seletor de wallpaper (aba Aparência)**: carrossel de miniaturas — opção Padrão, wallpapers em gradiente locais (Amanhecer, Oceano, Floresta, Noite em `assets/images/backgrounds/`) e opção Galeria (expo-image-picker, quality 0.7, sem corte).
- Aplicação do wallpaper: `<ImageBackground>` cobrindo a tela Hoje com véu semitransparente; outras telas mantêm fundo do tema.
- **Acabamento do wallpaper (expo-linear-gradient, pointerEvents="none")**: degradês da cor de fundo do tema (#FFFFFF claro / #131F24 escuro) para transparente no topo e na base; vinheta leve nas bordas (rgba(0,0,0,0.12)).
- **Slider "Escurecer o plano de fundo"** na aba Aparência: ajusta em tempo real a camada escura sobre o wallpaper, com persistência local e clamping.
- **Mascote interativo na tela Hoje**: toque direto no gatinho dispara animação de tremida (Animated.sequence translateX -6→6→-4→4→0 com leve escala) e som `assets/sounds/miau.mp3` (expo-av, `Audio.Sound.createAsync` em try/catch, `unloadAsync()` ao final). Container flutuante do banner usa `pointerEvents="box-none"` para toque sem bloquear scroll da trilha.
- **Ícone de fogo da aba inferior "Hoje"** segue a regra do cabeçalho: cor neutra/apagada com pendentes; vermelho vibrante (#FF3B30/#FF4B4B) com preenchimento dourado ao completar 100% do dia.

## Decisions, constraints & rationale

- Tarefa concluída é permanente no dia (`completed: true`); proibido desmarcar (evita XP infinito); XP creditado uma única vez, após confirmação em modal.
- Onboarding controlado por flag no AsyncStorage; usuários com metas não o revêem.
- Persistência local via AsyncStorage (sem backend): perfil, fonte, wallpaper e intensidade do véu, carregados no arranque (`_layout.tsx`/`App.tsx`) via contexto de preferências.
- Metas nas Configurações por escolha do usuário; bloqueio do perfil é estado de UI.
- Padrões aceitos: completar tarefa via callback (`requestComplete`); celebração via effect com guarda; Lottie decorativo com pointerEvents="none" e camadas por zIndex; `isDark` derivado do hook `useHabitData` (tema não expõe `isDark` diretamente).
- Wallpapers do catálogo gerados localmente em gradiente; escolha do usuário prevalece sobre o gatinho animado apenas na tela Hoje.
- Nota técnica: na versão atual do `expo-font`, funções exportadas diretamente (sem objeto `Font`).
- Sons curtos de feedback são carregados sob demanda e descarregados após o uso (evitar vazamento de memória com expo-av).

## Open questions & assumptions

- Reset da ofensiva em dias sem conclusão: inferido, não confirmado.
- Bônus de XP existe; valores exatos não confirmados.
- Sem autenticação/contas; dados puramente locais. Se houver sync/remoto, revisar regras de XP/ofensiva.
- Não confirmado se haverá expansão de personalização (cores, mais animações, mais sons) além de fontes/Lottie/wallpaper.
- Não confirmado se haverá acesso rápido a metas fora das Configurações.
- Wallpaper aplica-se apenas à tela Hoje; não confirmado se o usuário deseja estendê-lo a outras abas.