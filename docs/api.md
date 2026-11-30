# AgriConnect AI: Backend API Guide

The backend is Supabase (PostgreSQL). The frontend reads data with `supabase.from(...)` and runs business actions with `supabase.rpc(...)`. Money, points and roles can only be changed through the functions below, never by direct inserts or updates.

## 1. Setup

```js
import { createClient } from '@supabase/supabase-js'

const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY)
```

Get `SUPABASE_URL` and `SUPABASE_ANON_KEY` from Supabase, Project Settings, API. Never put the `service_role` key in frontend code.

## 2. Demo logins (password: Test@1234)

| Role   | Email                          |
|--------|--------------------------------|
| Farmer | ramesh.farmer@example.com      |
| Farmer | lakshmi.farmer@example.com     |
| Buyer  | malnad.buyer@example.com       |
| Buyer  | sri.buyer@example.com          |
| Buyer  | karnataka.buyer@example.com    |

```js
await supabase.auth.signInWithPassword({ email, password })
```

## 3. Signup

Role, name, phone and language go in `options.data`. The database creates the profile, reward account and (for buyers) the wallet automatically. Farmers get registration points.

```js
await supabase.auth.signUp({
  email, password,
  options: { data: { role: 'farmer', full_name: 'Name', phone: '98450...', preferred_language: 'kn' } }
})
```

`role` is `'farmer'` or `'buyer'`. Admin accounts are created by hand.

## 4. Functions (call with `supabase.rpc`)

| Function | Caller | Parameters | What it does |
|---|---|---|---|
| `place_bid` | Buyer | `p_listing`, `p_amount` | Bids and holds funds. Must beat the highest bid and the minimum price. Returns the bid id. |
| `cancel_bid` | Buyer | `p_bid` | Cancels own active bid, releases funds. |
| `accept_bid` | Farmer | `p_bid` | Pays from held funds, records the sale (2% fee), marks the listing sold, rejects other bids, awards points. Returns the transaction id. |
| `reject_bid` | Farmer | `p_bid` | Rejects a bid, releases funds. |
| `cancel_listing` | Farmer | `p_listing` | Cancels the listing and releases all bid holds. Listings cannot be deleted. |
| `wallet_demo_topup` | Buyer | `p_amount` (1 to 100000) | Simulated add-funds. Returns available balance. |
| `redeem_points` | Farmer | `p_points` (100, 250 or 500) | Returns a discount code (5%, 10%, 15%). |
| `validate_discount_code` | Any user | `p_code` | Returns the discount percent. |
| `place_order` | Any user | `p_equipment`, `p_quantity`, `p_code` (optional) | Equipment order, pay on delivery. Returns the order id. |
| `admin_refund_transaction` | Admin | `p_txn`, `p_reason` | Refunds the buyer's wallet. |
| `admin_set_kyc` | Admin | `p_user`, `p_status` | Sets KYC status. |
| `admin_stats` | Admin | none | Dashboard numbers as JSON. |

Examples:

```js
const { data, error } = await supabase.rpc('place_bid', {
  p_listing: listingId, p_amount: 21500
})

await supabase.rpc('accept_bid', { p_bid: bidId })
await supabase.rpc('wallet_demo_topup', { p_amount: 5000 })
await supabase.rpc('redeem_points', { p_points: 100 })
await supabase.rpc('place_order', { p_equipment: id, p_quantity: 2, p_code: 'AGRI-XXXXXXXX' })
```

Always check `error`. Show `error.message` to the user; the messages are written to be readable.

## 5. Reading data (`supabase.from(...).select()`)

Row-level security means each user sees only what they should.

| Table | What it holds |
|---|---|
| `profiles` | Own profile (name, phone, role, district, crops, KYC) |
| `public_profiles` | Names of other users without phone numbers (logged-in only) |
| `listings` | Crop listings (`status`: open, sold, cancelled) |
| `bids` | Bids (`status`: active, accepted, rejected, cancelled) |
| `wallets` | Own `balance` and `locked_balance`. Available = balance minus locked. |
| `wallet_transactions` | Own wallet ledger (topup, hold, release, debit, refund) |
| `transactions` | Completed sales |
| `reward_accounts` | Own points balance and total earned |
| `points_ledger` | Own points history |
| `reward_rules` | Points per event |
| `reward_redemptions` | Own discount codes |
| `equipment` | Marketplace products with `discount_percent` and `sponsor` |
| `orders` | Own equipment orders |
| `notifications` | Own notifications (bid received, accepted, low balance, etc.) |

```js
const { data } = await supabase.from('listings').select('*').eq('status', 'open')
```

Creating a listing is a normal insert into `listings` (farmers only). Points are awarded automatically by a trigger.

## 6. Automatic rewards

No call needed. Points are awarded for registration (farmers), completing the profile (name, phone, district and at least one crop), listing a crop, and completing a sale. Duplicates are blocked.

## 7. Common errors

| Message | Meaning |
|---|---|
| Insufficient wallet balance. Please add funds. | Buyer's available balance is too low for the bid. |
| Bid must be higher than the current highest bid | Raise the amount. |
| Bid is below the minimum price | Below the farmer's minimum. |
| This listing is not open for bidding | Sold or cancelled. |
| Listing is no longer open | The bid was accepted or the listing was cancelled before this action. |
| Only buyers can place bids | Logged-in user is not a buyer. |
| Only the listing owner can accept bids | Wrong farmer. |
| Not enough points | Redeem amount exceeds the points balance. |
| Invalid or expired discount code | Wrong, used or older than 30 days. |

## 8. For Member C (AI services)

`wallet_credit_verified(p_user, p_amount, p_payment_id)` is backend-only. It can be called only with the `service_role` key from the Python server, after verifying a real payment. Never call it from the browser. A payment id can be credited only once.

## 9. Uploading crop photos

Photos go in the `crop-images` storage bucket. The file path must start with the logged-in
user's id, or the upload is rejected. Only JPG, PNG or WebP files up to 5 MB are accepted.

```js
const path = `${user.id}/${Date.now()}-${file.name}`
const { error } = await supabase.storage.from('crop-images').upload(path, file)
const { data } = supabase.storage.from('crop-images').getPublicUrl(path)
// save data.publicUrl into listings.image_url
```