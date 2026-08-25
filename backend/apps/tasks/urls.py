from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import TaskViewSet, TaskboardColumnViewSet, SubTaskViewSet, TaskCommentViewSet

router = DefaultRouter()
router.register(r'columns', TaskboardColumnViewSet, basename='taskboard-column')
router.register(r'subtasks', SubTaskViewSet, basename='subtask')
router.register(r'comments', TaskCommentViewSet, basename='task-comment')
router.register(r'', TaskViewSet, basename='task')

urlpatterns = [
    path('', include(router.urls)),
]
