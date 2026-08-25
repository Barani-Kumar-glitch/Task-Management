from rest_framework import serializers
from .models import Task, TaskboardColumn, SubTask, TaskComment, TaskLabel
from apps.users.serializers import UserSerializer
from apps.projects.serializers import ProjectSerializer

class TaskboardColumnSerializer(serializers.ModelSerializer):
    class Meta:
        model = TaskboardColumn
        fields = '__all__'

class TaskLabelSerializer(serializers.ModelSerializer):
    class Meta:
        model = TaskLabel
        fields = '__all__'

class SubTaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubTask
        fields = '__all__'

class TaskCommentSerializer(serializers.ModelSerializer):
    user_details = UserSerializer(source='user', read_only=True)

    class Meta:
        model = TaskComment
        fields = '__all__'

class TaskSerializer(serializers.ModelSerializer):
    assigned_users = UserSerializer(source='users', many=True, read_only=True)
    created_by_details = UserSerializer(source='created_by', read_only=True)
    project_details = ProjectSerializer(source='project', read_only=True)
    column_details = TaskboardColumnSerializer(source='board_column', read_only=True)
    subtasks = SubTaskSerializer(many=True, read_only=True)
    comments = TaskCommentSerializer(many=True, read_only=True)

    class Meta:
        model = Task
        fields = '__all__'
