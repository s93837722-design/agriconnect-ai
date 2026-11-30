from common import login

USERS = {
    "buyer":  ("malnad.buyer@example.com",  "Test@1234"),
    "farmer": ("ramesh.farmer@example.com", "Test@1234"),
}

# Ramesh's Paddy listing and some equipment from your seed data
LISTING_ID = "c1111111-1111-1111-1111-111111111111"
EQUIPMENT_ID = "6a8cf30b-09fe-48bd-9ba6-856c6efc9f34"  # Hybrid Paddy Seeds


def rpc(client, name, params=None):
    try:
        res = client.rpc(name, params or {}).execute()
        print(f"  OK  {name} ->", res.data)
        return res.data
    except Exception as e:
        print(f"  ERR {name} -> {e}")
        return None


buyer = login(*USERS["buyer"])
farmer = login(*USERS["farmer"])
buyer_id = buyer.auth.get_user().user.id

print("\n=== buyer: wallet and bid ===")
rpc(buyer, "my_role")
rpc(buyer, "wallet_demo_topup", {"p_amount": 30000})
rpc(buyer, "place_bid", {"p_listing": LISTING_ID, "p_amount": 24000})

print("\n=== farmer: accept the bid ===")
rpc(farmer, "my_role")
bids = (
    farmer.table("bids").select("*")
    .eq("listing_id", LISTING_ID).eq("buyer_id", buyer_id)
    .order("created_at", desc=True).limit(1).execute().data
)
print("  bid found:", bids[0]["id"] if bids else None, "status:", bids[0]["status"] if bids else None)
if bids:
    rpc(farmer, "accept_bid", {"p_bid": bids[0]["id"]})

print("\n=== buyer: points, discount code, order ===")
rpc(buyer, "redeem_points", {"p_points": 100})
codes = (
    buyer.table("reward_redemptions").select("code,discount_percent,status")
    .order("created_at", desc=True).limit(1).execute().data
)
print("  latest redemption:", codes)
code = codes[0]["code"] if codes else None
if code:
    rpc(buyer, "validate_discount_code", {"p_code": code})
rpc(buyer, "place_order", {"p_equipment": EQUIPMENT_ID, "p_quantity": 1, "p_code": code})
print("\n=== farmer: redeem points and order equipment with the code ===")
rpc(farmer, "redeem_points", {"p_points": 100})
codes = (
    farmer.table("reward_redemptions").select("code,discount_percent,status")
    .order("created_at", desc=True).limit(1).execute().data
)
print("  latest redemption:", codes)
code = codes[0]["code"] if codes else None
if code:
    rpc(farmer, "validate_discount_code", {"p_code": code})
    rpc(farmer, "place_order", {"p_equipment": EQUIPMENT_ID, "p_quantity": 1, "p_code": code})