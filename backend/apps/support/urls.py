from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TicketViewSet, TicketReplyViewSet, KnowledgeBaseViewSet, NoticeViewSet

router = DefaultRouter()
router.register(r'tickets', TicketViewSet, basename='ticket')
router.register(r'replies', TicketReplyViewSet, basename='ticket-reply')
router.register(r'knowledge-base', KnowledgeBaseViewSet, basename='knowledge-base')
router.register(r'notices', NoticeViewSet, basename='notice')

urlpatterns = [
    path('', include(router.urls)),
]
