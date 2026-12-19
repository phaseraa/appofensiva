# Project memory

## Product intent & audience

- App de hábitos/tarefas diárias estilo "streak" (ofensiva) em Expo/React Native, com foco em motivação diária.
- Domínio: tarefas/metas diárias, XP por tarefa, ofensiva (streak) de dias completados, progresso percentual do dia.
- Usuário exige edições cirúrgicas: nunca recriar o projeto; alterar só o necessário preservando código existente; listar explicitamente o que NÃO pode ser tocado (layout, cores, fontes, Lottie, AsyncStorage, travas de XP, som, EAS Build).

## Brand personality & voice

- Tom energético, motivacional e direto, estilo Duolingo ("SIM, EU CONCLUÍ!", "PARABÉNS!...").
- UI em pt-BR.

## Visual design & UX direction

- Modais de feedback: confirmação para ações irreversíveis; modal de comemoração vibrante com chama pulsante ao fechar o dia (100%).
- Onboarding (~3 telas) explicando ofensiva/XP, com cadastro das primeiras metas e escolha de ícone.
- Tela Hoje: trilha de tarefas (componente tipo `HabitPath`), toque para concluir; tarefa concluída fica travada visual/interativamente.
- Celebração dispara apenas no fechamento do dia na sessão (guarda contra retrigger).
- Lottie em `assets/animations/`: `gatofundo.json` (fundo da tela Hoje, LottieView absoluto, zIndex 0, opacity ~0.30, pointerEvents="none"); `gatoatemais.json` (gatinho acenando no modal de comemoração).
- Fontes Google via `useFonts` (Nunito padrão; Playfair Display, Roboto Condensed, Archivo Black, Poppins, Sevillana). Seletor de fonte na aba Aparência (carrossel, troca global em tempo real). Bitcount Grid Double removida; fallback para Nunito via AsyncStorage.
- Cabeçalho Hoje: flutuante com sombra, fogo cinza (#9CA3AF) com pendentes; vermelho (#FF4B4B) com dourado/pulsação ao completar; ofensiva em #FF9600. Cabeçalho tem zIndex 10 / elevation 6 — elementos abaixo não devem sobrepor.
- Mascote/balão de fala na tela Hoje: arraste livre em 2D (X e Y) via gesture; balão e gatinho no mesmo container animado (shared values), sem re-render durante o drag; feedback de "segurado" leve (contorno laranja). Limites: minY abaixo do cabeçalho (balão nunca entra atrás da barra azul), maxY acima da trilha/barra inferior, laterais dentro da tela. ~150px de espaço superior reservado ao balão; evitar `marginTop` negativo que esconda o balão atrás do cabeçalho; nenhum pai imediato com `overflow: 'hidden'`.
- Navegação inferior minimalista: abas "Hoje" e "Calendário"; metas geridas em Configurações (Perfil, Aparência, Lembretes, Metas com "+" flutuante).
- Perfil em 2 estados: visualização bloqueada ("Editar Perfil") vs. edição (campos liberados, foto com câmera, "Salvar Perfil").
- Indicador de scroll flutuante nas Configurações (ChevronDown pulsante via onScroll).
- Seletor de wallpaper (Aparência): carrossel de miniaturas — Padrão (tema + gatinho), gradientes locais (Amanhecer, Oceano, Floresta, Noite em `assets/images/backgrounds/`) e Galeria (expo-image-picker, quality 0.7, sem corte). Aplicado só na tela Hoje via `<ImageBackground>` com véu semitransparente.
- Vinheta do wallpaper (expo-linear-gradient, pointerEvents="none"): degradê escuro translúcido real (preto rgba 0.55→0.15→transparent no topo; inverso na base), igual para tema claro/escuro.
- Slider "Escurecer o plano de fundo" na Aparência: intensidade da camada escura em tempo real, persistida localmente, com clamping.

## Decisions, constraints & rationale

- Tarefa concluída é permanente no dia (`completed: true`); proibido desmarcar (evita XP infinito); XP creditado uma única vez, após confirmação em modal.
- Onboarding controlado por flag no AsyncStorage; usuários com metas não o revêem.
- Persistência local via AsyncStorage (sem backend): perfil, fonte, wallpaper, intensidade do véu e posição 2D do mascote, carregados no arranque via contexto de preferências.
- Padrões aceitos: `requestComplete` via callback; celebração via effect com guarda; Lottie decorativo com pointerEvents="none" e camadas por zIndex; `isDark` derivado de `useHabitData`; animações de arraste via shared values (sem setState no gesto).
- Posição do mascote: `{ x, y }` persistido em AsyncStorage com fallback seguro — se a tela mudar de tamanho, posição re-clamped aos limites; dados corrompidos → volta ao centro padrão. Trilha fornece altura ao mascote via prop.
- Vinheta usa exclusivamente preto translúcido (não cor do tema).
- Nota técnica: na versão atual do `expo-font`, funções exportadas diretamente (sem objeto `Font`).
- **Som de vitória**: `utils/playWinSound.ts` via `expo-av`, com `try/catch`, guarda anti-duplicação e `unloadAsync` ao finalizar. Disparado uma única vez quando o modal de comemoração abre (`visible`); `stopWinSound()` ao fechar/desmontar. Áudio em `assets/sounds/win.mp3`. Som não deve ser alterado sem pedido explícito.

## Open questions & assumptions

- Reset da ofensiva em dias sem conclusão: inferido, não confirmado.
- Bônus de XP existe; valores exatos não confirmados.
- Sem autenticação/contas; dados puramente locais. Se houver sync/remoto, revisar regras de XP/ofensiva.
- Não confirmado se haverá expansão de personalização (cores, mais animações/som) além de fontes/Lottie/wallpaper.
- Não confirmado se haverá acesso rápido a metas fora das Configurações.
- Wallpaper aplica-se apenas à tela Hoje; extensão a outras abas não confirmada.