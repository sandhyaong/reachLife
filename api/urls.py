from django.urls import path
from . import views

urlpatterns = [
    path('login/', views.api_login, name='api_login'),
    path('users/', views.api_users, name='api_users'),
    path('users/<int:user_id>/', views.api_user_detail, name='api_user_detail'),
    path('users/<int:user_id>/packages/', views.api_user_packages, name='api_user_packages'),
    path('packages/', views.api_packages, name='api_packages'),
    path('payments/options/', views.api_payment_options, name='api_payment_options'),
    path('payments/process/', views.api_process_payment, name='api_process_payment'),
]
