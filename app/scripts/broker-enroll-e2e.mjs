/**
 * Broker enrollment through the app's own route, checked against the registry the
 * marketplace actually reads:
 *   IDKit request (signed by /api/world/rp-context) -> World ID Simulator -> proof
 *   -> POST /api/world/verify for a fresh wallet -> isVerified on RentalRegistry.identity()
 *   -> session bound -> a second wallet for the same human is refused
 *
 * The last on-chain check is the point: if IDENTITY_BINDING_ADDRESS drifts from the
 * identity contract RentalRegistry was deployed with, enrollment "succeeds" but every
 * buyRoom from that broker reverts with BrokerNotVerified.
 *
 * Needs the dev server (the action-suffix and simulator paths are dev-only).
 * Registers a throwaway wallet on testnet.
 *   BASE_URL=http://localhost:3000 node scripts/broker-enroll-e2e.mjs
 */
import { readFileSync } from "node:fs";
import crypto from "node:crypto";
import { IDKit, proofOfHuman } from "@worldcoin/idkit-core";
import { createPublicClient, defineChain, http, parseAbi } from "viem";
import { generatePrivateKey, privateKeyToAccount } from "viem/accounts";

const env = Object.fromEntries(
  readFileSync(new URL("../.env.local", import.meta.url), "utf8")
    .split("\n").filter((l) => l.includes("=") && !l.trim().startsWith("#"))
    .map((l) => [l.slice(0, l.indexOf("=")).trim(), l.slice(l.indexOf("=") + 1).trim()]),
);
const BASE = process.env.BASE_URL ?? "http://localhost:3000";

let failed = 0;
function check(label, ok, detail = "") {
  console.log(`   ${ok ? "PASS" : "FAIL"}  ${label}${detail ? `  (${detail})` : ""}`);
  if (!ok) failed += 1;
}

const pub = createPublicClient({
  chain: defineChain({
    id: 296, name: "Hedera Testnet",
    nativeCurrency: { name: "HBAR", symbol: "HBAR", decimals: 18 },
    rpcUrls: { default: { http: [env.HEDERA_RPC_URL ?? "https://testnet.hashio.io/api"] } },
  }),
  transport: http(undefined, { timeout: 60_000, retryCount: 5 }),
});

/** A fresh action per run, so the simulator's identity yields a fresh nullifier. */
const action = `broker-verify-e2e-${crypto.randomUUID().slice(0, 8)}`;

async function prove() {
  const ctx = await (await fetch(`${BASE}/api/world/rp-context`, {
    method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ action }),
  })).json();
  if (!ctx.signature) throw new Error(`rp-context refused: ${JSON.stringify(ctx)}`);
  const request = await IDKit.request({
    app_id: env.NEXT_PUBLIC_WORLD_APP_ID, action, environment: env.NEXT_PUBLIC_WORLD_ENVIRONMENT ?? "staging",
    allow_legacy_proofs: false, session_id: "create", rp_context: ctx,
  }).preset(proofOfHuman());
  // Through the app's own dev route, so that path is exercised too. Never log the URI.
  const sim = await fetch(`${BASE}/api/dev/simulate`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ connect_url: request.connectorURI }),
  });
  if (!sim.ok) throw new Error(`simulator route ${sim.status}`);
  const completion = await request.pollUntilCompletion({ timeout: 120_000 });
  if (!completion.success) throw new Error(`IDKit: ${completion.error}`);
  return completion.result;
}

async function enroll(wallet, result) {
  const res = await fetch(`${BASE}/api/world/verify`, {
    method: "POST", headers: { "content-type": "application/json" },
    body: JSON.stringify({ action, wallet, result }),
    signal: AbortSignal.timeout(300_000),
  });
  return { status: res.status, body: await res.json().catch(() => ({})) };
}

console.log(`action ${action}\n`);
console.log("1. World ID proof via the simulator");
const result = await prove();
check("proof received with a session", Boolean(result.responses?.length && result.session_id));

console.log("\n2. enroll a fresh wallet");
const wallet = privateKeyToAccount(generatePrivateKey()).address;
const enrolled = await enroll(wallet, result);
check("route accepts the proof", enrolled.status === 200 && enrolled.body.ok, `${enrolled.status} ${enrolled.body.error ?? ""}`);
check("session bound", enrolled.body.sessionBound === true);

console.log("\n3. the marketplace's registry sees the broker");
const registry = env.RENTAL_REGISTRY_ADDRESS;
const identity = await pub.readContract({
  address: registry, abi: parseAbi(["function identity() view returns (address)"]), functionName: "identity",
});
check("IDENTITY_BINDING_ADDRESS matches RentalRegistry.identity()", identity.toLowerCase() === env.IDENTITY_BINDING_ADDRESS?.toLowerCase(), identity);
const verified = await pub.readContract({
  address: identity, abi: parseAbi(["function isVerified(address) view returns (bool)"]),
  functionName: "isVerified", args: [wallet],
});
check("wallet is a verified broker for buyRoom", verified, wallet);

console.log("\n4. the same human cannot enroll a second wallet");
const second = await enroll(privateKeyToAccount(generatePrivateKey()).address, result);
check("second wallet refused", second.status === 409, `${second.status} ${second.body.error ?? ""}`);

console.log(failed === 0 ? "\nALL CHECKS PASSED" : `\n${failed} CHECK(S) FAILED`);
process.exit(failed === 0 ? 0 : 1);
