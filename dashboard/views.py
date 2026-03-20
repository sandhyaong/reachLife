from django.shortcuts import render, redirect


def dashboard_view(request):
    if not request.session.get("is_authenticated"):
        return redirect("login")
    return render(request, "dashboard/index.html")
