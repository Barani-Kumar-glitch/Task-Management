from rest_framework import serializers
from .models import Ticket, TicketReply, KnowledgeBase, Notice
from apps.users.serializers import UserSerializer

class TicketReplySerializer(serializers.ModelSerializer):
    user_details = UserSerializer(source='user', read_only=True)

    class Meta:
        model = TicketReply
        fields = '__all__'

class TicketSerializer(serializers.ModelSerializer):
    user_details = UserSerializer(source='user', read_only=True)
    agent_details = UserSerializer(source='agent', read_only=True)
    replies = TicketReplySerializer(many=True, read_only=True)

    class Meta:
        model = Ticket
        fields = '__all__'
        read_only_fields = ['user', 'company', 'agent']

class KnowledgeBaseSerializer(serializers.ModelSerializer):
    class Meta:
        model = KnowledgeBase
        fields = '__all__'

class NoticeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Notice
        fields = '__all__'
