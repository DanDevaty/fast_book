from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ServiceViewSet, TimeSlotViewSet, ReservationViewSet, update_reservation_status

router = DefaultRouter()
router.register(r'services', ServiceViewSet)
router.register(r'timeslots', TimeSlotViewSet, basename='timeslot')
router.register(r'reservations', ReservationViewSet)

urlpatterns = [
    path('', include(router.urls)),
    path('admin/reservations/<int:pk>/', update_reservation_status, name='update_reservation_status'),
]
