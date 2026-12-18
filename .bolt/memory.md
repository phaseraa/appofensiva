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
- Tipografia: 7 fontes do Google Fonts instaladas e carregadas na inicialização via `useFonts` (Nunito como padrão; Playfair Display, Bitcount Grid Double, Roboto Condensed, Archivo Black, Poppins, Sevillana como alternativas).
- Seletor de fonte na tela de Configurações, seção "Estilo de Fonte": cartões roláveis na horizontal, cada opção exibindo o próprio nome no estilo da fonte; fonte ativa marcada com borda verde e rótulo "Selecionada".
- Troca de fonte é global (Text e TextInput) e em tempo real, sem recarregar o app; fontes de peso único (Archivo Black, Sevillana) usam seu único estilo em todos os casos.

## Decisions, constraints & rationale

- Regra de produto obrigatória: tarefa concluída é permanente no dia (`completed: true`); proibido desmarcar — elimina XP infinito; XP somado exatamente uma vez, após confirmação do usuário.
- XP só é creditado após confirmação explícita em modal ("SIM, EU CONCLUÍ!" / "Cancelar").
- Onboarding controlado por flag no AsyncStorage; usuários com metas salvas não o veem novamente.
- Persistência local no dispositivo via AsyncStorage (sem backend conhecido).
- Padrões aceitos: completar tarefa via callback (`requestComplete`) em vez de toggle direto; celebração via effect com guarda contra retrigger.
- Preferência de fonte persistida no AsyncStorage (chave `@app_font_family`) e aplicada via contexto de tema/preferências registrado globalmente no arranque (`_layout.tsx`/`App.tsx`).
- Nota técnica: na versão atual do `expo-font`, as funções são exportadas diretamente (sem objeto `Font`) — relevante para imports/correções futuras.

## Open questions & assumptions

- Reset da ofensiva em dias sem conclusão: comportamento inferido, não confirmado explicitamente pelo usuário.
- Bônus de XP (mencionado no onboarding) existe no app; valores exatos não confirmados.
- Sem autenticação/contas; dados puramente locais. Se houver sync/remoto no futuro, revisar regras de XP/ofensiva.
- Não confirmado se o usuário deseja expandir a personalização de tema (ex.: escolha de cores) além de fontes.