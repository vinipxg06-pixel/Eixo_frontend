# Antes de colocar o frontend no ar

**IMPORTANTE:** quando o sistema for para um servidor de verdade, troque `http://localhost:8082` pelo endereço real da API (com `https://`) nas 8 páginas **e** no `config.js`. Senão o navegador bloqueia as chamadas à API.

As 8 páginas são as que têm a linha `Content-Security-Policy` (no trecho `connect-src`): login, dashboard, clientes, veículos, estoque, orçamentos, ordens de serviço e fluxo de caixa.
