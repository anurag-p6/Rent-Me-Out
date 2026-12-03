# Project summary

## One-line pitch

Rent Me Out lets an owner list a time-limited right to rent a room, lets a verified
broker buy that right, and lets a tenant check the current holder on Hedera.

## What is implemented

- **Owner onboarding:** connect a wallet, complete a World ID uniqueness check, create a
  Semaphore identity in the browser, submit property details and a deed PDF, and see
  application status. The private identity secret stays in the browser.
- **Registrar review:** view pending applications, retrieve and decrypt the submitted
  deed, then approve or reject the application. Approval adds the owner's opaque
  Semaphore commitment to the current Hedera registry. Rejection reason and status are
  recorded in Arkiv.
- **Room-right listings:** an approved owner creates a Semaphore membership proof in
  their browser. The proof binds the listing period, price, payout wallet and coordinates.
  `RentalRegistry` checks it and creates a supply-one ATS token for that room and period.
- **Broker enrollment and purchase:** World ID checks personhood; the backend binds the
  identity and session to a wallet on Hedera. A verified broker buys a room by paying the
  owner in USDC. The token moves from contract custody to the broker in the same
  transaction.
- **Public room discovery:** the marketplace searches Arkiv listings by indexed fields
  such as city, status and price. Hedera supplies current rights state and holder data;
  sample rooms are identified as samples and cannot be purchased.
- **Tenant verification:** a public QR or room link shows the current holder and dates
  from Hedera. A tenant can start a fresh viewing challenge; the broker completes a
  World ID session proof, and the backend checks that session against the on-chain
  holder. The page can show a green or red result.
- **Lifecycle and disputes:** the registrar can freeze or unfreeze a room token with a
  hashed reason. An unsold listing can be cancelled. Anyone can call the contract's
  expiry function after the period ends; the app also has a sweep endpoint. The listing
  is invalid at its end time even before the burn transaction is sent.
- **Purchase history and broker workspace:** show bought room rights, QR links and
  purchase records read from contract events.
- **Public Arkiv profile:** a connected Rabdi wallet can publish a wallet-and-role
  profile entity and renew it. It is public, read-only, and expires after 180 days.
- **Illustrative 3D landing page:** an animated flat walkthrough explains the intended
  listing, verification, purchase and expiry flow.

## Not implemented (important for the pitch)

- There is **no tenant security-deposit escrow**, deposit refund, rent collection,
  move-in/move-out inspection, multi-signature dispute release, or tenant lease workflow.
  The escrow in the contract holds the **room-right token** until purchase, not cash.
- The one-time USDC payment is from the broker to the owner for the room-rental right.
  The broker and tenant arrange rent, deposit and lease off-platform.
- There is no lease NFT and no monthly rent-payment history. Contract events record the
  room-right purchase and lifecycle actions.
- The product does not tokenize property title. A registrar reviews the deed off-chain;
  a Semaphore commitment lets an owner prove approved membership without identifying
  the property publicly. The ATS token represents one room's rental right for one period.
- A Semaphore approval is single-use. Because fresh applications use fresh opaque
  commitments, the contract cannot link separate listing cycles for the same physical
  room to enforce cross-cycle overlap. The registrar is expected to avoid approving an
  overlapping re-application.
- No platform commission, listing fee, escrow fee, verification fee or premium listing
  price is implemented. `buyRoom` sends the full configured price to the owner's payout
  wallet. A revenue percentage is a business-model proposal, not a code fact.
- No property-price oracle or payment gateway is integrated. USDC settlement is a direct
  token transfer on Hedera.

## Technology by layer

| Layer | Implemented technology | Notes |
|---|---|---|
| Frontend | Next.js App Router, React, TypeScript | Marketing, marketplace, owner, registrar, broker and public verification screens. |
| Wallet and chain client | viem with an injected browser wallet | The current app package does not include wagmi. |
| Interactive graphics | Three.js, React Three Fiber, Drei, GSAP | Used by the landing-page room scene and timeline. |
| Backend/API | Next.js Route Handlers, Node.js, viem | The frontend and server API are in the same Next.js app; no separate backend service was found. |
| Smart contracts | Solidity 0.8.23, Foundry | `RentalRegistry`, `BrokerIdentityRegistry`, `Roles`, and test-only `DemoUSDC`; Semaphore contracts are dependencies. |
| Rights/payment network | Hedera Testnet, EVM chain ID 296 | Registry state, ATS room tokens, identity/session bindings and USDC purchase settlement. |
| Public query index | Arkiv Rabdi, chain ID 7794095 | Property applications, room listings, rights records and optional public profiles. |
| File storage | Swarm via `@ethersphere/bee-js` | Deed and property data are AES-256-GCM encrypted by the app before upload. No IPFS integration was found. |
| Identity | World ID 4 / IDKit | Server-side proof validation; uniqueness binding is kept on Hedera. The local example config supports staging and a development simulator. |
| Oracles | None found | Listing coordinates are owner-supplied and reviewed by the registrar, not independently oracle-verified. |
| Payments | USDC-compatible ERC-20 interface on Hedera | The checked-in deployment manifest points to `DemoUSDC`, an open-mint testnet token. No payment gateway is used. |
| Database | No SQL or conventional database found in the active app flow | Arkiv is the public index; Hedera is rights/payment authority; Swarm stores encrypted files; browser local storage keeps local profile pointers and owner identity material. |
| Hosting/CI | `[TODO: confirm]` | No Dockerfile, CI workflow, or checked-in hosting deployment configuration was found. Environment templates and Foundry deploy scripts are present. |

The root README describes SQLite/Postgres, Hardhat, wagmi, scheduled burns and an event
listener in places. Those were not found in the active implementation inspected for this
summary. The app uses Foundry/viem, has no conventional database, and expires tokens with
an explicit `expire`/sweep call rather than an automatically scheduled burn.

## Components and data flow

1. **Owner submits a property.** The owner completes the World ID flow and prepares a
   Semaphore identity in the browser. `POST /api/properties` receives the application
   and deed, encrypts the deed and private details with the server's AES-256-GCM key,
   uploads the ciphertext to Swarm, and creates a `PropertyApplication` entity on Arkiv.
   Arkiv stores public status, timestamps, registry scope, an owner tag and a ciphertext
   reference; it does not store the deed, address or commitment in plaintext.
2. **Registrar reviews it.** The registrar UI queries the Arkiv queue and fetches the
   protected deed through the registrar-only route. Approval calls
   `RentalRegistry.approveProperty`, adding the commitment to the Semaphore group on
   Hedera, then patches the Arkiv status. Rejection emits a contract event and records
   the status/reason in Arkiv.
3. **Owner creates a listing.** The browser generates a Semaphore proof against the
   approved group. Its message binds the period, price, payout and coordinates. The
   listing API relays `createListing` using the registrar signer. The contract consumes
   the proof's nullifier, records the listing and asks the configured ATS Factory to
   issue a supply-one room-right token into contract custody. After Hedera confirms,
   the API creates a `RoomListing` entity in Arkiv. Arkiv indexing failure does not undo
   the on-chain listing.
4. **Broker buys the right.** World ID verification is checked by the backend, which
   binds the identity and session to the broker wallet in `BrokerIdentityRegistry`.
   The broker approves the USDC token and calls `buyRoom`. In one Hedera transaction,
   USDC transfers from broker to owner and the ATS token moves from `RentalRegistry` to
   broker. The app then syncs the public Arkiv status and rights record; Arkiv is not the
   authority for the sale.
5. **Tenant checks the broker.** A public verify page resolves the room from Hedera and
   uses Arkiv for discovery metadata/record links. For a live viewing, the tenant's
   browser requests a stateless HMAC challenge. The broker proves their saved World ID
   session against the fresh request. The backend validates it and checks
   `sessionMatchesHolder` on Hedera before returning the result.
6. **The room right ends or is disputed.** The registrar's API can freeze/unfreeze the
   ATS token. At the end date, read methods report the right as expired; a later
   `expire` call burns the token. Arkiv listing and rights entities have network expiry
   aligned with the rental date, capped at 180 days for listings and rights. Applications
   expire after 90 days. No move-out report or deposit refund is triggered.

## Main screens and API routes

| Area | Current routes/components |
|---|---|
| Landing and marketplace | `/`, `/marketplace`, `/marketplace/[roomId]`; 3D explainer, indexed filters, listing detail and buy panel. |
| Owner | `/owner`, `/owner/new`, `/owner/listings/new`; verification, property application, status, listing proof and listing form. |
| Registrar | `/registrar`; application queue/deed review, decisions, room freeze/unfreeze and lifecycle controls. |
| Broker | `/broker`, `/broker/presence`; owned rights, purchase history, QR and presence flow. |
| Tenant | `/verify/[propertyId]`; public room state and broker-presence result. |
| Property/application API | `/api/properties`, `/api/properties/[applicationId]/deed`, `/api/group`. |
| Listing and purchase API | `/api/listings`, `/api/purchases`, `/api/arkiv/listings`, `/api/rooms`, `/api/rooms/[listingId]/sync`. |
| Presence/World ID API | `/api/world/*`, `/api/presence/[roomId]/*`; proof checks, challenge, request context, verification and receipt. |
| Registrar lifecycle API | `/api/rooms/[listingId]/freeze`, `/api/rooms/[listingId]/lifecycle`, `/api/rooms/sweep`. |

## Contract names and key functions

| Contract | Role and relevant functions |
|---|---|
| `RentalRegistry` | Core approved-property group and rental-right registry. `approveProperty`, `revokeProperty`, `rejectProperty`, `listingMessage`, `createListing`, `buyRoom`, `cancelListing`, `freezeRoom`, `unfreezeRoom`, `expire`, `expireMany`, `holderOf`, `isValid`, `roomState`, `verifyRoom`, `approvedRoot`. It holds room tokens before sale and transfers the full USDC price directly to the owner. |
| `BrokerIdentityRegistry` | One-to-one World ID identity/wallet and session bindings. `registerBroker`, `removeBroker`, `bindIdentity`, `bindSession`, `isVerified`, `sessionMatchesHolder`, and wallet/identity lookup views. |
| `Roles` | Owner and registrar access control inherited by the registry contracts. `setRegistrar`, `transferOwnership`. |
| `DemoUSDC` | Testnet-only, six-decimal ERC-20 stand-in. `mint` is deliberately unrestricted; `approve`, `transfer`, and `transferFrom` support the demo purchase. |
| Semaphore v4 contracts | External package contracts deployed for membership proofs: `Semaphore` and `SemaphoreVerifier`; `RentalRegistry` invokes group and proof operations. |
| Hedera ATS Factory/Resolver | Existing external ATS contracts. The registry calls the factory to create each supply-one room-right token; the resolver supplies ATS token behavior. |

There is no separate lease-NFT contract, property-title token, tenant-deposit escrow,
recurring-rent function, commission calculation, or platform-fee recipient in the active
contract source.

## Fees and revenue implementation

No listing fee, platform commission, escrow fee, verification fee or percentage split is
implemented in the Solidity contracts or active API flow inspected. There is no fee
constant, basis-point calculation, or platform recipient. `createListing` does not
collect a fee. `buyRoom` transfers exactly the listing's configured USDC price from the
broker to the owner's `payout` address. The transaction gas is separate from product
revenue. Any proposed “small cut” and its percentage need the team's confirmation:

**Commission rate for the deck:** `[TODO: confirm]`

**Whether commission is charged on broker-to-owner room-right sales or tenant rent:**
`[TODO: confirm]`

Tenant rent is currently arranged off-platform, so the app has no code path to deduct a
cut from it.
