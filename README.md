# Demo de Transcrição de Áudio em Português - Tempo Real

Este projeto demonstra o uso da **Web Speech Recognition API** para transcrição em tempo real de áudio em português brasileiro, incluindo medição de WER (Word Error Rate) e latência.

## 🎯 Funcionalidades

### ✨ Transcrição em Tempo Real
- **Reconhecimento contínuo** com resultados intermediários e finais
- **Suporte a múltiplos idiomas**: Português (pt-BR) e English (en-US)
- **Duas fontes de áudio**:
  - Microfone (tempo real)
  - Arquivo de áudio (com reprodução sincronizada)

### 🔒 Reconhecimento On-Device (Novo!)
- **Processamento local**: Transcrição sem enviar dados para a nuvem
- **Privacidade aprimorada**: Áudio permanece no dispositivo
- **Funciona offline**: Após baixar os recursos necessários
- **Menor latência**: Processamento local geralmente mais rápido
- **Suporte a pt-BR e en-US**: Ambos idiomas disponíveis para modo on-device

### 📊 Métricas de Performance
- **WER (Word Error Rate)**: Cálculo automático usando distância de Levenshtein
- **Latência**: Medição do tempo entre fim do áudio e resultado da transcrição
- **Visualização em tempo real**: Gráfico de latência histórica
- **Estatísticas detalhadas**: Substituições, deleções e inserções

### 🎛️ Interface Moderna
- Design responsivo e intuitivo
- Controles por teclado (Ctrl+Space, Ctrl+R)
- Indicadores visuais de status
- Notificações toast para feedback

## 🚀 Como Usar

### 1. Abrir o Demo
```bash
# Servir os arquivos localmente (recomendado)
python -m http.server 8000
# ou
npx serve .
```

### 2. Transcrição por Microfone
1. Selecione "Microfone (Tempo Real)"
2. Clique em "🎤 Iniciar Transcrição"
3. Permita o acesso ao microfone quando solicitado
4. Fale em português brasileiro
5. Veja a transcrição aparecer em tempo real

### 3. Transcrição de Arquivo de Áudio
1. Selecione "Arquivo de Áudio"
2. Faça upload de um arquivo de áudio (MP3, WAV, etc.)
3. Clique em "▶️ Reproduzir e Transcrever"
4. O áudio será reproduzido enquanto a transcrição acontece

### 4. Medição de WER
1. Cole o texto de referência correto no campo "Transcrição de Referência"
2. Execute a transcrição
3. O WER será calculado automaticamente e exibido com detalhamento de erros

### 5. Modo On-Device (Reconhecimento Local)
1. Selecione o idioma desejado (pt-BR ou en-US)
2. Marque a opção "📱 Local (On-Device)"
3. O sistema verificará automaticamente a disponibilidade:
   - ✅ **Recursos disponíveis offline**: Pronto para usar
   - 📥 **Recursos podem ser baixados**: Clique em "Baixar Recursos"
   - ❌ **Modo local não disponível**: Navegador não suporta ou idioma indisponível
4. Uma vez disponível, a transcrição funcionará completamente offline
5. **Benefícios**:
   - Privacidade total (dados não saem do dispositivo)
   - Funciona sem conexão à internet
   - Geralmente menor latência
   - Ideal para dados sensíveis (GDPR compliance)

## 🔧 Requisitos Técnicos

### Compatibilidade de Navegadores
**Reconhecimento Básico (Cloud):**
- ✅ **Chrome/Chromium** (Recomendado)
- ✅ **Microsoft Edge**
- ⚠️ **Safari** (Suporte limitado)
- ❌ **Firefox** (Não suportado nativamente)

**Reconhecimento On-Device:**
- ✅ **Chrome/Chromium 130+** (Com suporte completo à nova API)
- ⚠️ **Microsoft Edge** (Verifique versão)
- ❌ **Safari/Firefox** (Não suportado)

### Permissões Necessárias
- **Microfone**: Para transcrição em tempo real
- **HTTPS**: Necessário para acesso ao microfone (exceto localhost)
- **Armazenamento**: Para baixar recursos on-device (se aplicável)

## 📁 Estrutura do Projeto

```
speechrecog-browser/
├── index.html              # Interface principal
├── styles.css              # Estilos modernos
├── transcription.js        # Motor de reconhecimento de voz
├── metrics.js              # Cálculo de WER e latência
├── main.js                 # Controlador principal
└── README.md              # Documentação
```

## 🧠 Algoritmos Utilizados

### WER (Word Error Rate)
```
WER = (S + D + I) / N × 100%
```
Onde:
- **S**: Substituições (palavras trocadas)
- **D**: Deleções (palavras removidas)
- **I**: Inserções (palavras adicionadas)
- **N**: Total de palavras na referência

### Cálculo de Latência
- **Início**: Timestamp quando a fala termina (`onspeechend`)
- **Fim**: Timestamp quando o resultado final é recebido
- **Latência = Fim - Início** (tempo de processamento real)

### Normalização de Texto
- Conversão para minúsculas
- Remoção de pontuação
- Normalização de espaços em branco

## ⌨️ Atalhos de Teclado

| Atalho | Ação |
|--------|------|
| `Ctrl + Space` | Iniciar/Parar transcrição por microfone |
| `Ctrl + R` | Limpar transcrição |

## 🎨 Personalização

### Configurações de Reconhecimento
```javascript
// Em transcription.js - Modo Cloud
this.recognition.continuous = true;        // Reconhecimento contínuo
this.recognition.interimResults = true;    // Resultados intermediários
this.recognition.lang = 'pt-BR';          // Português brasileiro
this.recognition.maxAlternatives = 1;     // Uma alternativa por resultado

// Modo On-Device (Nova API)
this.recognition.options = {
    langs: ['pt-BR'],                      // Array de idiomas
    processLocally: true                   // Ativa processamento local
};
```

### Estilos CSS
Todas as cores e estilos podem ser personalizados através das variáveis CSS em `:root`:

```css
:root {
    --primary-color: #2563eb;
    --success-color: #059669;
    --error-color: #dc2626;
    /* ... */
}
```

## 🐛 Solução de Problemas

### Microfone não funciona
1. Verifique se o navegador suporta Web Speech Recognition
2. Confirme que a permissão de microfone foi concedida
3. Teste em HTTPS ou localhost
4. Verifique o console do navegador para erros

### WER muito alto
1. Certifique-se de que o texto de referência está correto
2. Fale claramente e em ritmo moderado
3. Teste em ambiente com pouco ruído
4. Verifique se o idioma está configurado corretamente

### Latência alta
1. Teste com conexão de internet estável
2. Use Chrome/Edge para melhor performance
3. Evite executar outros processos pesados simultaneamente
4. **Considere usar o modo on-device** para menor latência

### Modo On-Device não disponível
1. Verifique se está usando Chrome/Chromium 130+ ou Edge recente
2. O navegador pode não suportar a nova API ainda
3. Alguns idiomas podem não estar disponíveis para on-device
4. Fallback automático para modo cloud ocorrerá

### Erro de rede no modo On-Device
1. Se ver "Erro de rede" no modo on-device, pode indicar fallback para cloud
2. Verifique se os recursos foram baixados corretamente
3. Teste desconectando da internet para confirmar funcionamento offline
4. Re-instale os recursos se necessário

## 📖 Recursos Adicionais

- [Web Speech API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)
- [On-Device Speech Recognition Explainer](https://github.com/WICG/speech-api/blob/main/proposals/on-device-speech-recognition.md)
- [WER Calculation](https://en.wikipedia.org/wiki/Word_error_rate)
- [Levenshtein Distance](https://en.wikipedia.org/wiki/Levenshtein_distance)
- [GDPR and Voice Data Privacy](https://gdpr.eu/)

## 🤝 Contribuição

Para melhorias e correções:
1. Teste com diferentes arquivos de áudio em português
2. Reporte bugs e problemas de compatibilidade
3. Sugira melhorias na interface ou algoritmos

## 📄 Licença

Este projeto é open source e está disponível sob a licença MIT.
