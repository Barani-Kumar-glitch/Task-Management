from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ProjectTimeLogViewSet, ProjectTimeLogBreakViewSet

router = DefaultRouter()
router.register(r'breaks', ProjectTimeLogBreakViewSet, basename='timelog-break')
router.register(r'', ProjectTimeLogViewSet, basename='timelog')

urlpatterns = [
    path('', include(router.urls)),
]
