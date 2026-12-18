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
- Fontes Google via `useFonts` (Nunito padrão; Playfair Display, Roboto Condensed, Archivo Black, Poppins, Sevillana). Seletor de fonte na aba Aparência (carrossel, troca global em tempo real). A fonte Bitcount Grid Double foi removida do projeto (pacote, imports, useFonts e lista do seletor); fallback automático para Nunito se salva no AsyncStorage.
- Cabeçalho Hoje: ícone de fogo cinza (#9CA3AF) com pendentes; vermelho (#FF4B4B) com dourado/pulsação ao completar; número da ofensiva em #FF9600. Cabeçalho flutuante com sombra suave (shadowOpacity ~0.08 claro / 0.35 escuro, elevation 6) e borda inferior fina sobre o wallpaper.
- Navegação inferior minimalista: abas "Hoje" e "Calendário" apenas; metas geridas dentro de Configurações (abas internas: Perfil, Aparência, Lembretes, Metas com "+" flutuante).
- Perfil em 2 estados: visualização bloqueada (cartão compacto, botão "Editar Perfil") vs. edição (campos liberados, toque na foto com ícone de câmera, botão "Salvar Perfil").
- Indicador de scroll flutuante nas Configurações (ChevronDown pulsante via onScroll).
- **Seletor de wallpaper (aba Aparência)**: carrossel horizontal de miniaturas clicáveis com: opção **Padrão** (fundo liso do tema claro/escuro + gatinho), wallpapers em gradiente gerados localmente (Amanhecer, Oceano, Floresta, Noite — PNGs em `assets/images/backgrounds/`) e opção **Galeria** ("+" via expo-image-picker, quality 0.7, sem corte/proporção fixa).
- Aplicação do wallpaper: `<ImageBackground>` cobrindo a tela Hoje com véu semitransparente para legibilidade; outras telas mantêm fundo do tema.
- **Acabamento do wallpaper (expo-linear-gradient, pointerEvents="none")**: degradês suaves da cor de fundo do tema (#FFFFFF claro / #131F24 escuro) para transparente no topo (abaixo do cabeçalho) e na base (acima da barra de abas), sem cortes secos; vinheta leve nas bordas (rgba(0,0,0,0.12)) para profundidade e legibilidade da trilha.
- **Slider "Escurecer o plano de fundo"** na aba Aparência (abaixo do seletor de wallpaper): ajusta em tempo real a intensidade da camada escura sobre o wallpaper, com persistência local e clamping de valores salvos fora do intervalo.

## Decisions, constraints & rationale

- Tarefa concluída é permanente no dia (`completed: true`); proibido desmarcar (evita XP infinito); XP creditado uma única vez, após confirmação em modal.
- Onboarding controlado por flag no AsyncStorage; usuários com metas não o revêem.
- Persistência local via AsyncStorage (sem backend): perfil, fonte (`@app_font_family`), wallpaper (`@app_wallpaper`) e intensidade do véu do wallpaper, carregados no arranque (`_layout.tsx`/`App.tsx`) via contexto de preferências.
- Metas nas Configurações por escolha do usuário; bloqueio do perfil é estado de UI.
- Padrões aceitos: completar tarefa via callback (`requestComplete`); celebração via effect com guarda; Lottie decorativo com pointerEvents="none" e camadas por zIndex; `isDark` derivado do hook `useHabitData` (tema não expõe `isDark` diretamente).
- Wallpapers do catálogo foram gerados localmente em gradiente (não fornecidos pelo usuário); escolha do usuário prevalece sobre o gatinho animado apenas na tela Hoje.
- Nota técnica: na versão atual do `expo-font`, funções exportadas diretamente (sem objeto `Font`).

## Open questions & assumptions

- Reset da ofensiva em dias sem conclusão: inferido, não confirmado.
- Bônus de XP existe; valores exatos não confirmados.
- Sem autenticação/contas; dados puramente locais. Se houver sync/remoto, revisar regras de XP/ofensiva.
- Não confirmado se haverá expansão de personalização (cores, mais animações) além de fontes/Lottie/wallpaper.
- Não confirmado se haverá acesso rápido a metas fora das Configurações.
- Wallpaper aplica-se apenas à tela Hoje; não confirmado se o usuário deseja estendê-lo a outras abas.