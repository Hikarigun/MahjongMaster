# MahjongMaster — Riichi Dojo de Torneio

Aplicação web completa de treinamento intensivo de **Riichi Mahjong (Japonês / EMA / WRC / Mahjong Soul / Tenhou)** projetada para evoluir rapidamente para torneios em 14 dias.

## O que está incluído

- **Bootcamp de 14 Dias & Painel de Prontidão**: cronograma diário de 2 semanas com contagem regressiva, XP, patentes do Dojo, métricas por pilar e backup/importação de progresso em JSON entre celular e PC.
- **Treinador de Descarte (Eficiência / Ukeire + Dilemas WWYD)**:
  - Engine matemática real de cálculo de **Shanten** (Padrão, Chiitoitsu e Kokushi Musou), **Ukeire** (peças vivas) e qualidade de 2º nível.
  - Filtros de 1-Shanten, 2-Shanten, Sem Honras e Chinitsu Pro + modo **"Comprar Próxima Peça"** para jogar a mão até o Tenpai/Tsumo.
  - 10 Dilemas Curados de Torneio (WWYD) cobrindo Teoria dos 5 Blocos, Dora, Double East, Sanmenchan, Sanshoku, Iittsu, Furiten e Honitsu.
- **Treinador de Esperas & Tenpai (Waits)**: níveis Básico, Formas Complexas (4 a 7 peças) e Chinitsu Pro (13 peças no mesmo naipe) com cronômetro.
- **Treinador de Defesa (Betaori)**: cenários contra Riichi com motor real de segurança (**Genbutsu**, **Honras mortas**, **Kabe / No-Chance**, **Suji / Ryousuji**, **One-Chance**, alerta de **Dora**).
- **Treinador de Yaku, Han, Fu & Pontuação**: avaliação completa de todos os Yakus oficiais, exceções de Fu (20 Fu Pinfu Tsumo, 25 Fu Chiitoitsu, 30 Fu Open Pinfu) e pagamentos Dealer/Non-Dealer.
- **Simulador de Mesa 4 Jogadores + Coach IA ao Vivo**:
  - Jogue partidas **Tonpuusen (4 rodadas)** ou **1 Mão Rápida** contra 3 IAs com estilos distintos (Equilibrado, Agressivo, Defensivo).
  - Regras reais: Muralha Morta, Dora/Uradora, Aka-Dora (Red 5), Chi/Pon/Riichi/Tsumo/Ron, Furiten, Honba e Ryukyoku.
  - **Coach IA ao vivo** destacando descartes ótimos, alertas de defesa contra Riichi e **Review Pós-Mão** com sua taxa de precisão!
- **8 Lições Estruturadas + Enciclopédia de Yaku + Tabela Han × Fu**.

## Executar localmente

```bash
npm install
npm run dev
```

## Testes e Build

```bash
npm test
npm run build
```
