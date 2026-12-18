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
- Listagem de tarefas do dia (componente tipo `HabitPath`) com toque para concluir; tarefa concluída fica visual/interativamente travada (toque não faz nada).
- Celebração deve disparar apenas no fechamento do dia na sessão (efeito reagindo a estado), não a cada reabertura do app num dia já completo.

## Decisions, constraints & rationale

- Regra de produto obrigatória: tarefa concluída é permanente no dia (`completed: true`); é proibido desmarcar. Isso elimina o bug de XP infinito — XP é somado exatamente uma vez, apenas após confirmação do usuário.
- XP só é creditado após confirmação explícita em modal ("SIM, EU CONCLUÍ!" / "Cancelar").
- Onboarding controlado por flag no AsyncStorage; usuários com metas salvas não veem o onboarding novamente.
- Persistência local no dispositivo via AsyncStorage (sem backend conhecido).
- Padrões de implementação aceitos pelo usuário: completar tarefa via callback (`requestComplete`) em vez de toggle direto; celebração via effect disparado por mudança de estado, com guarda contra retrigger.

## Open questions & assumptions

- Reset da ofensiva em dias sem conclusão: comportamento inferido, não confirmado explicitamente pelo usuário.
- Bônus de XP (mencionado no onboarding) existe no app; detalhes exatos dos valores não confirmados.
- Não há indicação de autenticação ou contas; dados são puramente locais. Se houver sync/remoto no futuro, revisar regras de XP/ofensiva.