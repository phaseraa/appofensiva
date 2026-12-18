# Project memory

## Product intent & audience

- App de hábitos/tarefas diárias estilo "streak" (ofensiva) construído em Expo/React Native, com foco em motivação diária.
- Conceitos centrais do domínio: tarefas/metas diárias, XP por tarefa, ofensiva (streak) de dias completados, progresso percentual do dia.
- Usuário exige edições cirúrgicas: nunca recriar o projeto nem reescrever arquivos que não precisam de mudança; alterar apenas o necessário preservando estrutura/código existente.

## Brand personality & voice

- Tom energético, motivacional e direto, estilo Duolingo (ex.: confirmação "SIM, EU CONCLUÍ!", título "PARABÉNS! TAREFAS CONCLUÍDAS COM SUCESSO!").
- Comunicação em português (pt-BR) na UI.

## Visual design & UX direction

- Feedback por modais: confirmação antes de ações irreversíveis; modal de comemoração vibrante com animação de chama pulsante ao fechar o dia (100% das tarefas).
- Onboarding de boas-vindas em múltiplas telas (~3), explicando ofensiva e XP, permitindo cadastrar as primeiras metas com escolha de ícone.
- Listagem de tarefas do dia (componente tipo `HabitPath`) com toque para concluir; tarefa concluída fica travada visual/interativamente.
- Celebração dispara apenas no fechamento do dia na sessão (efeito reagindo a estado, não a cada reabertura num dia já completo).
- Lottie (lottie-react-native) integrado com animações em `assets/animations/`:
  - `gatofundo.json`: gato como fundo animado da aba Hoje/Ofensivas — `LottieView` absoluto (absoluteFillObject, zIndex 0, pointerEvents="none", autoPlay, loop), opacidade ~0.30 para legibilidade; conteúdo da aba em zIndex 1.
  - `gatoatemais.json`: gatinho acenando no modal de comemoração, em destaque entre mensagem de parabéns e estatísticas, em loop junto com a chama.
- Web exige pacote complementar do Lottie (já instalado).
- Tipografia: 7 fontes do Google Fonts instaladas e carregadas na inicialização via `useFonts` (Nunito como padrão; Playfair Display, Bitcount Grid Double, Roboto Condensed, Archivo Black, Poppins, Sevillana como alternativas).
- Seletor de fonte em Configurações ("Estilo de Fonte"): cartões roláveis na horizontal exibindo o próprio nome na fonte; ativa com borda verde e rótulo "Selecionada".
- Troca de fonte é global (Text e TextInput), em tempo real, sem recarregar; fontes de peso único usam seu único estilo em todos os casos.
- Cabeçalho da tela Hoje: ícone de fogo da ofensiva reflete o estado do dia — cinza neutro (#9CA3AF, sem destaque) enquanto houver tarefas pendentes; vermelho vibrante (#FF4B4B) com preenchimento dourado, brilho suave ao redor e pulsação rápida ao acender (100% concluído), com o número da ofensiva destacado em laranja vivo (#FF9600).

## Decisions, constraints & rationale

- Regra de produto obrigatória: tarefa concluída é permanente no dia (`completed: true`); proibido desmarcar — elimina XP infinito; XP somado exatamente uma vez, após confirmação do usuário.
- XP só é creditado após confirmação explícita em modal ("SIM, EU CONCLUÍ!" / "Cancelar").
- Onboarding controlado por flag no AsyncStorage; usuários com metas salvas não o veem novamente.
- Persistência local no dispositivo via AsyncStorage (sem backend conhecido).
- Padrões aceitos: completar tarefa via callback (`requestComplete`) em vez de toggle direto; celebração via effect com guarda contra retrigger; Lottie decorativo com pointerEvents="none" e camadas por zIndex.
- "Acender o fogo" do dia é sinalizado no cabeçalho com o mesmo critério da celebração (todas as tarefas confirmadas), reforçando o estado conquistado.
- Preferência de fonte persistida no AsyncStorage (chave `@app_font_family`) e aplicada via contexto de tema/preferências no arranque (`_layout.tsx`/`App.tsx`).
- Nota técnica: na versão atual do `expo-font`, as funções são exportadas diretamente (sem objeto `Font`).

## Open questions & assumptions

- Reset da ofensiva em dias sem conclusão: comportamento inferido, não confirmado explicitamente pelo usuário.
- Bônus de XP (mencionado no onboarding) existe no app; valores exatos não confirmados.
- Sem autenticação/contas; dados puramente locais. Se houver sync/remoto no futuro, revisar regras de XP/ofensiva.
- Não confirmado se o usuário deseja expandir a personalização de tema (cores, mais animações) além de fontes/Lottie.