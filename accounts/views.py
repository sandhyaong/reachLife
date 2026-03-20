from django.shortcuts import render, redirect


def login_view(request):
    if request.session.get("is_authenticated"):
        return redirect("dashboard")
    return render(request, "accounts/login.html")


def logout_view(request):
    request.session.flush()
    return redirect("login")
