from rest_framework import viewsets, permissions, status
from rest_framework.response import Response
from rest_framework.decorators import api_view, permission_classes
from django.core.mail import send_mail
from django.conf import settings
from datetime import datetime, timedelta, time
from .models import Service, TimeSlot, Reservation
from .serializers import ServiceSerializer, TimeSlotSerializer, ReservationSerializer

class ServiceViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = Service.objects.all()
    serializer_class = ServiceSerializer

class TimeSlotViewSet(viewsets.ReadOnlyModelViewSet):
    serializer_class = TimeSlotSerializer

    def get_queryset(self):
        queryset = TimeSlot.objects.all()
        date_param = self.request.query_params.get('date', None)
        if date_param is not None:
            try:
                target_date = datetime.strptime(date_param, '%Y-%m-%d').date()
                if target_date.weekday() >= 5:
                    return queryset.none()
                
                if not TimeSlot.objects.filter(date=target_date).exists():
                    services = Service.objects.all()
                    for service in services:
                        current_time = datetime.combine(target_date, time(9, 0))
                        end_of_day = datetime.combine(target_date, time(17, 0))
                        dur = timedelta(minutes=service.duration_minutes)
                        while current_time + dur <= end_of_day:
                            TimeSlot.objects.create(
                                service=service,
                                date=target_date,
                                start_time=current_time.time(),
                                end_time=(current_time + dur).time()
                            )
                            current_time += dur + timedelta(minutes=15)
            except ValueError:
                pass
            queryset = queryset.filter(date=date_param)
        return queryset.filter(is_booked=False)

class ReservationViewSet(viewsets.ModelViewSet):
    queryset = Reservation.objects.all()
    serializer_class = ReservationSerializer

    def get_permissions(self):
        if self.action in ['create', 'metadata']:
            return [permissions.AllowAny()]
        return [permissions.IsAuthenticated()]

    def perform_create(self, serializer):
        reservation = serializer.save(status='pending')
        time_slot = reservation.time_slot
        time_slot.is_booked = True
        time_slot.save()

        # Send email
        try:
            send_mail(
                'Reservation Confirmation',
                f'Dear {reservation.customer_name},\n\nYour reservation for {time_slot.service.name} on {time_slot.date} at {time_slot.start_time} is Pending Confirmation.',
                settings.DEFAULT_FROM_EMAIL,
                [reservation.customer_email],
                fail_silently=True,
            )
        except Exception as e:
            pass

@api_view(['PATCH'])
@permission_classes([permissions.IsAuthenticated])
def update_reservation_status(request, pk):
    try:
        reservation = Reservation.objects.get(pk=pk)
    except Reservation.DoesNotExist:
        return Response({'error': 'Not found'}, status=status.HTTP_404_NOT_FOUND)
    
    new_status = request.data.get('status')
    if new_status in dict(Reservation.STATUS_CHOICES):
        reservation.status = new_status
        reservation.save()
        if new_status == 'cancelled':
            reservation.time_slot.is_booked = False
            reservation.time_slot.save()
        return Response(ReservationSerializer(reservation).data)
    return Response({'error': 'Invalid status'}, status=status.HTTP_400_BAD_REQUEST)
