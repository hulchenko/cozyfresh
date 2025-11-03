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
        fetchBookings();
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
        fetchBookings();
      }
    } catch (error) {
      console.error('Failed to cancel booking:', error);
    } finally {
      setActionLoading(null);
    }
  };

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
      {/* Fixed Admin Header - Below Global Nav */}
      <div className="fixed top-[73px] left-0 right-0 z-40 bg-dark-elevated border-b border-dark-border">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header Row */}
          <div className="flex items-center justify-between py-4 border-b border-dark-border">
            <h1 className="text-xl sm:text-2xl font-bold text-light-text">Admin Dashboard</h1>
            <Button
              variant="outline"
              size="sm"
              onClick={() => signOut({ callbackUrl: '/' })}
              className="flex items-center gap-2"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">Sign Out</span>
            </Button>
          </div>

          {/* Tabs Row */}
          <div className="flex gap-2 py-4">
            <button
              onClick={() => setActiveTab('active')}
              className={`flex-1 sm:flex-none sm:min-w-[120px] py-2.5 px-4 rounded-md font-medium transition-colors ${
                activeTab === 'active'
                  ? 'bg-neon-mint-400 text-dark-bg'
                  : 'bg-dark-surface text-light-muted hover:bg-dark-bg hover:text-light-text'
              }`}
            >
              Active
              {activeTab === 'active' && bookings.length > 0 && (
                <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-dark-bg/20">
                  {bookings.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('completed')}
              className={`flex-1 sm:flex-none sm:min-w-[120px] py-2.5 px-4 rounded-md font-medium transition-colors ${
                activeTab === 'completed'
                  ? 'bg-neon-mint-400 text-dark-bg'
                  : 'bg-dark-surface text-light-muted hover:bg-dark-bg hover:text-light-text'
              }`}
            >
              Completed
              {activeTab === 'completed' && bookings.length > 0 && (
                <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-dark-bg/20">
                  {bookings.length}
                </span>
              )}
            </button>
            <button
              onClick={() => setActiveTab('cancelled')}
              className={`flex-1 sm:flex-none sm:min-w-[120px] py-2.5 px-4 rounded-md font-medium transition-colors ${
                activeTab === 'cancelled'
                  ? 'bg-neon-mint-400 text-dark-bg'
                  : 'bg-dark-surface text-light-muted hover:bg-dark-bg hover:text-light-text'
              }`}
            >
              Cancelled
              {activeTab === 'cancelled' && bookings.length > 0 && (
                <span className="ml-2 px-2 py-0.5 rounded-full text-xs bg-dark-bg/20">
                  {bookings.length}
                </span>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Content - Add padding for fixed headers (global nav 73px + admin header ~137px) */}
      <div className="pt-[240px] pb-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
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
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="bg-dark-elevated border border-dark-border rounded-lg p-4 sm:p-6 space-y-4"
                >
                  {/* Date */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-neon-mint-500 mb-1">
                        <Calendar className="w-4 h-4 flex-shrink-0" />
                        <span className="font-semibold truncate">{formatDate(booking.booking_date)}</span>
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
                      <span className="text-light-text truncate">{booking.customer_name}</span>
                    </div>
                    
                    <div className="flex items-start gap-2 min-w-0">
                      <Mail className="w-4 h-4 text-light-muted mt-0.5 flex-shrink-0" />
                      <a
                        href={`mailto:${booking.customer_email}`}
                        className="text-neon-mint-500 hover:underline truncate block"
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
                      <span className="text-light-text break-words">{booking.customer_address}</span>
                    </div>
                    
                    <div className="flex items-start gap-2">
                      <DollarSign className="w-4 h-4 text-light-muted mt-0.5 flex-shrink-0" />
                      <span className="text-light-text font-semibold">
                        ${booking.estimated_subtotal} (excl. GST)
                      </span>
                    </div>
                  </div>

                  {/* Service Details */}
                  <div className="pt-3 border-t border-dark-border">
                    <p className="text-xs text-light-subtle mb-2">Service Details</p>
                    <div className="text-xs text-light-muted space-y-1">
                      {booking.service_type && (
                        <p>
                          Type: <span className="text-light-text capitalize">{booking.service_type.replace('-', ' ')}</span>
                        </p>
                      )}
                      {booking.square_footage && (
                        <p>
                          Size: <span className="text-light-text">{booking.square_footage} sq ft</span>
                        </p>
                      )}
                      {booking.bedrooms > 0 && (
                        <p>
                          Bedrooms: <span className="text-light-text">{booking.bedrooms}</span>
                        </p>
                      )}
                      {booking.bathrooms > 0 && (
                        <p>
                          Bathrooms: <span className="text-light-text">{booking.bathrooms}</span>
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  {activeTab === 'active' && (
                    <div className="flex gap-2 pt-2">
                      <Button
                        size="sm"
                        onClick={() => handleComplete(booking.id)}
                        disabled={actionLoading === booking.id}
                        className="flex-1"
                      >
                        {actionLoading === booking.id ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <>
                            <CheckCircle className="w-4 h-4" />
                            <span className="hidden sm:inline">Complete</span>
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
                            <XCircle className="w-4 h-4" />
                            <span className="hidden sm:inline">Cancel</span>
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
    </div>
  );
}
