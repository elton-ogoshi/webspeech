# Demo de Transcrição de Áudio em Português - Tempo Real

Este projeto demonstra o uso da **Web Speech Recognition API** para transcrição em tempo real de áudio em português brasileiro, incluindo medição de WER (Word Error Rate) e latência.

## 🎯 Funcionalidades

### ✨ Transcrição em Tempo Real
- **Reconhecimento contínuo** com resultados intermediários e finais
- **Suporte ao português brasileiro** (pt-BR)
- **Duas fontes de áudio**:
  - Microfone (tempo real)
  - Arquivo de áudio (com reprodução sincronizada)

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

## 🔧 Requisitos Técnicos

### Compatibilidade de Navegadores
- ✅ **Chrome/Chromium** (Recomendado)
- ✅ **Microsoft Edge**
- ⚠️ **Safari** (Suporte limitado)
- ❌ **Firefox** (Não suportado nativamente)

### Permissões Necessárias
- **Microfone**: Para transcrição em tempo real
- **HTTPS**: Necessário para acesso ao microfone (exceto localhost)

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
// Em transcription.js
this.recognition.continuous = true;        // Reconhecimento contínuo
this.recognition.interimResults = true;    // Resultados intermediários
this.recognition.lang = 'pt-BR';          // Português brasileiro
this.recognition.maxAlternatives = 1;     // Uma alternativa por resultado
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
4. Verifique se o idioma está configurado para pt-BR

### Latência alta
1. Teste com conexão de internet estável
2. Use Chrome/Edge para melhor performance
3. Evite executar outros processos pesados simultaneamente

## 📖 Recursos Adicionais

- [Web Speech API - MDN](https://developer.mozilla.org/en-US/docs/Web/API/SpeechRecognition)
- [WER Calculation](https://en.wikipedia.org/wiki/Word_error_rate)
- [Levenshtein Distance](https://en.wikipedia.org/wiki/Levenshtein_distance)

## 🤝 Contribuição

Para melhorias e correções:
1. Teste com diferentes arquivos de áudio em português
2. Reporte bugs e problemas de compatibilidade
3. Sugira melhorias na interface ou algoritmos

## 📄 Licença

Este projeto é open source e está disponível sob a licença MIT.
