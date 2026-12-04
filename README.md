# miagente · agente BNB (taller BNB Agent Lab)

Agente vendedor A2A creado con BAG 0.0.17 (`bag init`) en **BSC Testnet (chain 97)**.

- **Oficio:** analista de riesgo de tokens (Token Due Diligence), informe en español sin consejos de inversión.
- **Skills A2A:** `negotiate` (presupuesto firmado por la wallet) y `notify_funded` (entrega tras pago en garantía ERC-8183).
- **Cobro:** rails ERC-8183 + B402, precio de prueba $0.10.
- **Modelo:** Pieverse `auto/free`. **Auto-topup desactivado** (`[budget].enabled = false`).
- **Wallet del agente (testnet):** `0x7a9a85b4B915F7E21Bde1ECD5D8b77a95f4e7f28`
- **Venta real completada:** trabajo ERC-8183 #1941 (presupuesto → garantía → entrega → cobro).

Correr en local:

```bash
pnpm install
bag doctor
bag dev
curl -fsS http://127.0.0.1:9000/.well-known/agent-card.json
```

Solo red de prueba; no usa Mainnet ni dinero real. Los secretos (`.studio/`) no se incluyen.

---

# miagente

A BNB Chain seller agent workspace scaffolded by `bag init` (bnbagent-studio).

- `app/agent/` — the valuable Agent + SOLE on-chain signer (TypeScript, `src/`).
- `.studio/` — secrets (encrypted keystore + .env.local); NEVER commit it.
- `bag dev` — run the agent locally; `bag doctor` — readiness checks.
- `bag deploy --provider aws` — deploy to AWS Bedrock AgentCore (uses the self-rendered `agentcore/` descriptor).

In Claude Code / Cursor, type `/bnbagent-studio` — the skill drives every step.
