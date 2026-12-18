<div align="center">

<!-- Troque pelo caminho real do seu ícone/banner no repo, ex: assets/images/icon.png -->
<img src="assets/images/icon.png" alt="Clove the Cat Logo" width="110" />

# Clove the Cat: Daily Streak

**Rastreador de hábitos e metas diárias obrigatórias - offline-first, com mascote interativo e gamificação.**

[![Platform](https://img.shields.io/badge/Platform-Android%20(APK)-1CB0F6?style=for-the-badge)](#instalação-android-apk)
[![Stack](https://img.shields.io/badge/Expo-React%20Native-1899D6?style=for-the-badge)](#stack--arquitetura)
[![Storage](https://img.shields.io/badge/Storage-AsyncStorage%20Offline-69C9BB?style=for-the-badge)](#stack--arquitetura)
[![Release](https://img.shields.io/github/v/release/SEU_USUARIO/SEU_REPO?include_prereleases&style=for-the-badge&color=FFC800)](../../releases)

[Baixar APK (Releases)](../../releases) • [Beta / Pre-releases](../../releases?q=prerelease%3Atrue) • [Regras de Ofensiva](#regras-críticas)

</div>

---

## Visão Geral

**Clove the Cat: Daily Streak** é um aplicativo mobile pessoal (Android primeiro) focado em consistência diária sem depender de backend. Todas as metas, ofensivas, preferências e wallpapers ficam salvos localmente via `AsyncStorage`.

### Destaques Visuais e UX
- **Paleta de estado:** Azul vibrante (`#1CB0F6` / `#1899D6`), metas pendentes em menta 3D (`#A8F2E7` / `#69C9BB`), concluídas em dourado (`#FFC800`) e ofensiva em vermelho (`#FF3B30`) ao fechar 100% do dia.
- **Tipografia dinâmica:** Base em *Nunito*, seletor nas Configurações (*Playfair Display*, *Roboto Condensed*, *Archivo Black*, *Poppins*, *Sevillana*) e *Great Vibes* no modal de conclusão.
- **Animações & Mascote:** Lottie com `renderMode="HARDWARE"` e banner flutuante interativo com tremida e áudio (`meow.mp3`).
- **Configurações em abas:** `Perfil`, `Aparência`, `Metas` e `Loja` (com *Streak Freeze*, wallpapers e modo claro/escuro).

## Regras Críticas
1. **Trava anti-farm de XP:** Metas concluídas não podem ser desmarcadas; exigem confirmação no modal antes de somar XP e avançar a ofensiva.
2. **Trilha livre:** Todas as metas do dia podem ser concluídas em qualquer ordem, conectadas por linha pontilhada.
3. **Notificações locais:** Agendamento diário fixo + alertas preventivos antes da meia-noite (cancelados ao concluir 100% das metas).

## Stack & Arquitetura
- **App:** React Native + Expo (Expo Router / TypeScript)
- **Persistência:** `AsyncStorage` (100% local / offline-first)
- **Mídia & UI:** `lottie-react-native`, `expo-av`, `expo-font`, `expo-image-picker`, `expo-linear-gradient`, `expo-notifications`
- **Package ID:** `com.phaseraa.clovethecat`

## Instalação (Android APK)

| Canal | Status | Como usar |
| :--- | :--- | :--- |
| **Estável (`v1.0.0+`)** | Recomendado | Baixe o `.apk` na aba **Releases** e instale no Android. |
| **Beta (`v0.x-beta.x`)** | Testes | Marcada como **Pre-release**; pode conter ajustes de UX/build. |

1. Acesse a aba [Releases](../../releases) e baixe o arquivo **`CloveTheCat-vX.Y.Z-android.apk`** (ou o `.apk` anexado do EAS).
2. No Android, permita **Instalar apps desconhecidos** para o navegador/gerenciador de arquivos.
3. Abra o APK e conclua a instalação. *(Em builds assinados de teste, o Android pode pedir confirmação extra do Play Protect.)*

## Build Local / EAS
```bash
npx expo install
eas build -p android --profile preview --clear-cache
