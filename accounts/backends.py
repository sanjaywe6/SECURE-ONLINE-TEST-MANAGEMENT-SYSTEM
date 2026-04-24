"""
Custom authentication backend for email-based login.
Handles authentication for CustomUser model which uses email as USERNAME_FIELD.
"""
from django.contrib.auth.backends import ModelBackend
from accounts.models import CustomUser


class EmailBackend(ModelBackend):
    """
    Authenticates using email instead of username.
    Required because CustomUser model uses email as USERNAME_FIELD.
    """
    def authenticate(self, request, username=None, password=None, **kwargs):
        try:
            user = CustomUser.objects.get(email=username)
        except CustomUser.DoesNotExist:
            return None
        
        if user.check_password(password) and self.user_can_authenticate(user):
            return user
        return None

    def get_user(self, user_id):
        try:
            return CustomUser.objects.get(pk=user_id)
        except CustomUser.DoesNotExist:
            return None
