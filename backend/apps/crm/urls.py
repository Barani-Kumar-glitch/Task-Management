from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import LeadViewSet, LeadPipelineViewSet, ContractViewSet

router = DefaultRouter()
router.register(r'pipelines', LeadPipelineViewSet, basename='lead-pipeline')
router.register(r'contracts', ContractViewSet, basename='contract')
router.register(r'leads', LeadViewSet, basename='lead')

urlpatterns = [
    path('', include(router.urls)),
]
