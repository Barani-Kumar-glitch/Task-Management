from rest_framework import serializers
from .models import Lead, LeadPipeline, LeadPipelineStage, Contract
from apps.users.serializers import UserSerializer

class LeadPipelineStageSerializer(serializers.ModelSerializer):
    class Meta:
        model = LeadPipelineStage
        fields = '__all__'

class LeadPipelineSerializer(serializers.ModelSerializer):
    stages = LeadPipelineStageSerializer(many=True, read_only=True)

    class Meta:
        model = LeadPipeline
        fields = '__all__'

class LeadSerializer(serializers.ModelSerializer):
    agent_details = UserSerializer(source='agent', read_only=True)
    stage_details = LeadPipelineStageSerializer(source='stage', read_only=True)

    class Meta:
        model = Lead
        fields = '__all__'

class ContractSerializer(serializers.ModelSerializer):
    client_details = UserSerializer(source='client', read_only=True)

    class Meta:
        model = Contract
        fields = '__all__'
