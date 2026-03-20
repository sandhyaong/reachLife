import json
from django.http import JsonResponse
from django.views.decorators.csrf import csrf_exempt
from django.views.decorators.http import require_http_methods

# ============================================================
# MOCK DATA - Replace these with your actual API calls later
# ============================================================

MOCK_USERS = [
    {
        "id": 1,
        "name": "Rahul Sharma",
        "email": "rahul.sharma@email.com",
        "phone": "+91 98765 43210",
        "city": "Mumbai",
        "joined": "2025-08-15",
        "status": "active",
    },
    {
        "id": 2,
        "name": "Priya Patel",
        "email": "priya.patel@email.com",
        "phone": "+91 87654 32109",
        "city": "Delhi",
        "joined": "2025-09-22",
        "status": "active",
    },
    {
        "id": 3,
        "name": "Amit Kumar",
        "email": "amit.kumar@email.com",
        "phone": "+91 76543 21098",
        "city": "Bangalore",
        "joined": "2025-10-10",
        "status": "inactive",
    },
    {
        "id": 4,
        "name": "Sneha Reddy",
        "email": "sneha.reddy@email.com",
        "phone": "+91 65432 10987",
        "city": "Hyderabad",
        "joined": "2025-11-05",
        "status": "active",
    },
    {
        "id": 5,
        "name": "Vikram Singh",
        "email": "vikram.singh@email.com",
        "phone": "+91 54321 09876",
        "city": "Jaipur",
        "joined": "2026-01-18",
        "status": "active",
    },
]

MOCK_PACKAGES = [
    {
        "id": 101,
        "user_id": 1,
        "name": "Goa Beach Paradise",
        "destination": "Goa, India",
        "duration": "5 Days / 4 Nights",
        "price": 25000,
        "start_date": "2026-04-10",
        "end_date": "2026-04-14",
        "status": "confirmed",
        "inclusions": ["Hotel", "Breakfast", "Sightseeing", "Airport Transfer"],
    },
    {
        "id": 102,
        "user_id": 1,
        "name": "Kerala Backwaters Escape",
        "destination": "Kerala, India",
        "duration": "7 Days / 6 Nights",
        "price": 42000,
        "start_date": "2026-06-01",
        "end_date": "2026-06-07",
        "status": "pending",
        "inclusions": ["Houseboat", "All Meals", "Guide", "Transport"],
    },
    {
        "id": 103,
        "user_id": 2,
        "name": "Manali Adventure Trek",
        "destination": "Manali, India",
        "duration": "4 Days / 3 Nights",
        "price": 18000,
        "start_date": "2026-05-15",
        "end_date": "2026-05-18",
        "status": "confirmed",
        "inclusions": ["Camping", "Meals", "Guide", "Equipment"],
    },
    {
        "id": 104,
        "user_id": 3,
        "name": "Rajasthan Royal Tour",
        "destination": "Rajasthan, India",
        "duration": "6 Days / 5 Nights",
        "price": 35000,
        "start_date": "2026-05-20",
        "end_date": "2026-05-25",
        "status": "cancelled",
        "inclusions": ["Heritage Hotels", "All Meals", "Private Car", "Guide"],
    },
    {
        "id": 105,
        "user_id": 4,
        "name": "Andaman Island Retreat",
        "destination": "Andaman Islands, India",
        "duration": "5 Days / 4 Nights",
        "price": 55000,
        "start_date": "2026-07-10",
        "end_date": "2026-07-14",
        "status": "confirmed",
        "inclusions": ["Resort", "Scuba Diving", "Ferry", "Meals"],
    },
    {
        "id": 106,
        "user_id": 5,
        "name": "Shimla Hill Station Bliss",
        "destination": "Shimla, India",
        "duration": "3 Days / 2 Nights",
        "price": 12000,
        "start_date": "2026-04-25",
        "end_date": "2026-04-27",
        "status": "confirmed",
        "inclusions": ["Hotel", "Breakfast", "Toy Train Ride"],
    },
    {
        "id": 107,
        "user_id": 2,
        "name": "Maldives Luxury Getaway",
        "destination": "Maldives",
        "duration": "5 Days / 4 Nights",
        "price": 120000,
        "start_date": "2026-08-01",
        "end_date": "2026-08-05",
        "status": "pending",
        "inclusions": ["Water Villa", "All Inclusive", "Snorkeling", "Spa"],
    },
]

MOCK_PAYMENT_OPTIONS = [
    {
        "id": "upi",
        "name": "UPI Payment",
        "description": "Pay using Google Pay, PhonePe, Paytm or any UPI app",
        "icon": "upi",
        "fields": ["upi_id"],
    },
    {
        "id": "card",
        "name": "Credit / Debit Card",
        "description": "Visa, Mastercard, Rupay accepted",
        "icon": "card",
        "fields": ["card_number", "expiry", "cvv", "name_on_card"],
    },
    {
        "id": "netbanking",
        "name": "Net Banking",
        "description": "All major banks supported",
        "icon": "bank",
        "fields": ["bank_name"],
    },
    {
        "id": "wallet",
        "name": "Mobile Wallet",
        "description": "Paytm, Amazon Pay, Mobikwik",
        "icon": "wallet",
        "fields": ["wallet_provider", "mobile_number"],
    },
    {
        "id": "emi",
        "name": "EMI",
        "description": "No-cost EMI available on select banks",
        "icon": "emi",
        "fields": ["card_number", "expiry", "cvv", "emi_tenure"],
    },
]


# ============================================================
# API VIEWS - Replace internals with your real API calls
# ============================================================

@csrf_exempt
@require_http_methods(["POST"])
def api_login(request):
    """Mock login API - replace with your actual auth API"""
    data = json.loads(request.body)
    user_id = data.get("user_id", "")
    password = data.get("password", "")

    # Mock validation - replace with real API call
    if user_id == "admin" and password == "admin123":
        request.session["is_authenticated"] = True
        request.session["user_name"] = "Admin"
        return JsonResponse({"success": True, "message": "Login successful", "user": {"name": "Admin"}})

    return JsonResponse({"success": False, "message": "Invalid credentials"}, status=401)


def api_users(request):
    """Mock users list API - replace with your actual API"""
    if not request.session.get("is_authenticated"):
        return JsonResponse({"error": "Unauthorized"}, status=401)

    search = request.GET.get("search", "").lower()
    users = MOCK_USERS
    if search:
        users = [u for u in users if search in u["name"].lower() or search in u["email"].lower()]

    return JsonResponse({"success": True, "users": users})


def api_user_detail(request, user_id):
    """Mock user detail API - replace with your actual API"""
    if not request.session.get("is_authenticated"):
        return JsonResponse({"error": "Unauthorized"}, status=401)

    user = next((u for u in MOCK_USERS if u["id"] == user_id), None)
    if not user:
        return JsonResponse({"error": "User not found"}, status=404)

    return JsonResponse({"success": True, "user": user})


def api_user_packages(request, user_id):
    """Mock user packages API - replace with your actual API"""
    if not request.session.get("is_authenticated"):
        return JsonResponse({"error": "Unauthorized"}, status=401)

    packages = [p for p in MOCK_PACKAGES if p["user_id"] == user_id]
    return JsonResponse({"success": True, "packages": packages})


def api_packages(request):
    """Mock all packages API - replace with your actual API"""
    if not request.session.get("is_authenticated"):
        return JsonResponse({"error": "Unauthorized"}, status=401)

    packages_with_users = []
    for pkg in MOCK_PACKAGES:
        pkg_copy = dict(pkg)
        user = next((u for u in MOCK_USERS if u["id"] == pkg["user_id"]), None)
        pkg_copy["user_name"] = user["name"] if user else "Unknown"
        packages_with_users.append(pkg_copy)

    return JsonResponse({"success": True, "packages": packages_with_users})


def api_payment_options(request):
    """Mock payment options API - replace with your actual API"""
    if not request.session.get("is_authenticated"):
        return JsonResponse({"error": "Unauthorized"}, status=401)

    return JsonResponse({"success": True, "options": MOCK_PAYMENT_OPTIONS})


@csrf_exempt
@require_http_methods(["POST"])
def api_process_payment(request):
    """Mock payment processing API - replace with your actual API"""
    if not request.session.get("is_authenticated"):
        return JsonResponse({"error": "Unauthorized"}, status=401)

    data = json.loads(request.body)
    return JsonResponse({
        "success": True,
        "message": "Payment processed successfully",
        "transaction_id": "TXN" + str(abs(hash(str(data))))[:8],
    })
