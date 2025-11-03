'use client';

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Loader2, CheckCircle, XCircle, LogOut, Calendar, MapPin, User, Phone, Mail, DollarSign } from 'lucide-react';
import { signOut } from 'next-auth/react';
import { Booking, BookingStatus } from '@/types/database';

type Tab = 'active' | 'completed' | 'cancelled';

export default function AdminDashboardPage() {
  const [activeTab, setActiveTab] = useState<Tab>('active');
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Fetch bookings
  const fetchBookings = async () => {
    setLoading(true);
    try {
      const response = await fetch(`/api/admin/bookings?status=${activeTab}`);
      if (response.ok) {
        const data = await response.json();
        setBookings(data.bookings);
      }
    } catch (error) {
      console.error('Failed to fetch bookings:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBookings();
  }, [activeTab]);

  // Complete booking
  const handleComplete = async (id: string) => {
    setActionLoading(id);
    try {
      const response = await fetch('/api/admin/bookings/complete', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        fetchBookings(); // Refresh list
      }
    } catch (error) {
      console.error('Failed to complete booking:', error);
    } finally {
      setActionLoading(null);
    }
  };

  // Cancel booking
  const handleCancel = async (id: string) => {
    if (!confirm('Are you sure you want to cancel this booking?')) return;
    
    setActionLoading(id);
    try {
      const response = await fetch('/api/admin/bookings/cancel', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ id }),
      });

      if (response.ok) {
        fetchBookings(); // Refresh list
      }
    } catch (error) {
      console.error('Failed to cancel booking:', error);
    } finally {
      setActionLoading(null);
    }
  };

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'active', label: 'Active', count: activeTab === 'active' ? bookings.length : 0 },
    { key: 'completed', label: 'Completed', count: activeTab === 'completed' ? bookings.length : 0 },
    { key: 'cancelled', label: 'Cancelled', count: activeTab === 'cancelled' ? bookings.length : 0 },
  ];

  const formatDate = (dateStr: string) => {
    return new Date(dateStr + 'T00:00:00').toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  return (
    <div className="min-h-screen bg-dark-bg">
      {/* Header */}
      <header className="bg-dark-elevated border-b border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-light-text">CozyFresh Admin</h1>
          <Button
            variant="outline"
            size="sm"
            onClick={() => signOut({ callbackUrl: '/' })}
            className="flex items-center gap-2"
          >
            <LogOut className="w-4 h-4" />
            Sign Out
          </Button>
        </div>
      </header>

      {/* Tabs */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex space-x-2 mb-6">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                activeTab === tab.key
                  ? 'bg-neon-mint-500 text-dark-bg'
                  : 'bg-dark-surface text-light-muted hover:bg-dark-elevated'
              }`}
            >
              {tab.label}
              {activeTab === tab.key && (
                <span className="ml-2 bg-dark-bg/20 px-2 py-0.5 rounded-full text-xs">
                  {bookings.length}
                </span>
              )}
            </button>
          ))}
        </div>

        {/* Bookings List */}
        {loading ? (
          <div className="flex justify-center items-center py-12">
            <Loader2 className="w-8 h-8 animate-spin text-neon-mint-500" />
          </div>
        ) : bookings.length === 0 ? (
          <div className="text-center py-12">
            <Calendar className="w-16 h-16 text-light-subtle mx-auto mb-4" />
            <p className="text-light-muted">No {activeTab} bookings found</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {bookings.map((booking) => (
              <div
                key={booking.id}
                className="bg-dark-elevated border border-dark-border rounded-lg p-6 space-y-4"
              >
                {/* Date */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-neon-mint-500 mb-1">
                      <Calendar className="w-4 h-4" />
                      <span className="font-semibold">{formatDate(booking.booking_date)}</span>
                    </div>
                    <p className="text-xs text-light-subtle">
                      Booked {new Date(booking.created_at).toLocaleDateString()}
                    </p>
                  </div>
                </div>

                {/* Customer Info */}
                <div className="space-y-2 text-sm">
                  <div className="flex items-start gap-2">
                    <User className="w-4 h-4 text-light-muted mt-0.5 flex-shrink-0" />
                    <span className="text-light-text">{booking.customer_name}</span>
                  </div>
                  
                  <div className="flex items-start gap-2">
                    <Mail className="w-4 h-4 text-light-muted mt-0.5 flex-shrink-0" />
                    <a
                      href={`mailto:${booking.customer_email}`}
                      className="text-neon-mint-500 hover:underline"
                    >
                      {booking.customer_email}
                    </a>
                  </div>
                  
                  <div className="flex items-start gap-2">
                    <Phone className="w-4 h-4 text-light-muted mt-0.5 flex-shrink-0" />
                    <a
                      href={`tel:${booking.customer_phone}`}
                      className="text-neon-mint-500 hover:underline"
                    >
                      {booking.customer_phone}
                    </a>
                  </div>
                  
                  <div className="flex items-start gap-2">
                    <MapPin className="w-4 h-4 text-light-muted mt-0.5 flex-shrink-0" />
                    <span className="text-light-text">{booking.customer_address}</span>
                  </div>
                  
                  <div className="flex items-start gap-2">
                    <DollarSign className="w-4 h-4 text-light-muted mt-0.5 flex-shrink-0" />
                    <span className="text-light-text font-semibold">
                      ${booking.estimated_subtotal} (excl. GST)
                    </span>
                  </div>
                </div>

                {/* Service Details */}
                {booking.booking_metadata && (
                  <div className="pt-3 border-t border-dark-border">
                    <p className="text-xs text-light-subtle mb-2">Service Details</p>
                    <div className="text-xs text-light-muted space-y-1">
                      {booking.booking_metadata.service_type && (
                        <p>
                          Type: <span className="text-light-text">{booking.booking_metadata.service_type}</span>
                        </p>
                      )}
                      {booking.booking_metadata.square_footage && (
                        <p>
                          Size: <span className="text-light-text">{booking.booking_metadata.square_footage} sq ft</span>
                        </p>
                      )}
                      {booking.booking_metadata.bedrooms && (
                        <p>
                          Bedrooms: <span className="text-light-text">{booking.booking_metadata.bedrooms}</span>
                        </p>
                      )}
                      {booking.booking_metadata.bathrooms && (
                        <p>
                          Bathrooms: <span className="text-light-text">{booking.booking_metadata.bathrooms}</span>
                        </p>
                      )}
                    </div>
                  </div>
                )}

                {/* Actions */}
                {activeTab === 'active' && (
                  <div className="flex gap-2 pt-2">
                    <Button
                      size="sm"
                      onClick={() => handleComplete(booking.id)}
                      disabled={actionLoading === booking.id}
                      className="flex-1 bg-neon-mint-500 hover:bg-neon-mint-400 text-dark-bg"
                    >
                      {actionLoading === booking.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4 mr-1" />
                          Complete
                        </>
                      )}
                    </Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      onClick={() => handleCancel(booking.id)}
                      disabled={actionLoading === booking.id}
                      className="flex-1"
                    >
                      {actionLoading === booking.id ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <XCircle className="w-4 h-4 mr-1" />
                          Cancel
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

