// Database types for Supabase bookings table
// Auto-generated types matching the database schema

export type BookingStatus = 'active' | 'completed' | 'cancelled';

export interface FurnitureCleaningData {
  oneSeater: number;
  twoSeater: number;
  threeSeater: number;
  chair: number;
}

export interface Database {
  public: {
    Tables: {
      bookings: {
        Row: {
          // Primary Key
          id: string;
          
          // Booking Details
          booking_date: string; // ISO date string (YYYY-MM-DD)
          status: BookingStatus;
          cancellation_token: string;
          
          // Service Details
          service_type: string;
          square_footage: number;
          bedrooms: number;
          bathrooms: number;
          kitchens: number;
          windows: number;
          pet_hair_level: string;
          
          // Add-Ons (Boolean)
          has_basement: boolean;
          has_ceiling_fans: boolean;
          has_laundry_room: boolean;
          
          // Add-Ons (Counts)
          staircases: number;
          blinds_windows: number;
          bedsheet_changes: number;
          
          // Deep Cleaning Options
          clean_fridge: boolean;
          clean_oven: boolean;
          
          // Furniture Cleaning
          furniture_cleaning: FurnitureCleaningData;
          
          // Contact Information
          customer_name: string;
          customer_email: string;
          customer_phone: string;
          customer_address: string;
          parking_instructions: string | null;
          access_details: string | null;
          additional_notes: string | null;
          
          // Pricing
          estimated_subtotal: number;
          billable_hours: number;
          
          // Square Integration
          square_customer_id: string | null;
          square_invoice_id: string | null;
          square_invoice_number: string | null;
          
          // Metadata
          created_at: string; // ISO timestamp
          updated_at: string; // ISO timestamp
          completed_at: string | null; // ISO timestamp
          cancelled_at: string | null; // ISO timestamp
          reminder_sent_at: string | null; // ISO timestamp
        };
        Insert: {
          // Primary Key (optional, auto-generated)
          id?: string;
          
          // Required fields for insert
          booking_date: string;
          status: BookingStatus;
          cancellation_token: string;
          
          service_type: string;
          square_footage: number;
          bedrooms: number;
          bathrooms: number;
          kitchens: number;
          windows?: number;
          pet_hair_level: string;
          
          has_basement?: boolean;
          has_ceiling_fans?: boolean;
          has_laundry_room?: boolean;
          
          staircases?: number;
          blinds_windows?: number;
          bedsheet_changes?: number;
          
          clean_fridge?: boolean;
          clean_oven?: boolean;
          
          furniture_cleaning?: FurnitureCleaningData;
          
          customer_name: string;
          customer_email: string;
          customer_phone: string;
          customer_address: string;
          parking_instructions?: string | null;
          access_details?: string | null;
          additional_notes?: string | null;
          
          estimated_subtotal: number;
          billable_hours: number;
          
          square_customer_id?: string | null;
          square_invoice_id?: string | null;
          square_invoice_number?: string | null;
          
          // Timestamps (optional, auto-generated)
          created_at?: string;
          updated_at?: string;
          completed_at?: string | null;
          cancelled_at?: string | null;
          reminder_sent_at?: string | null;
        };
        Update: {
          // All fields optional for updates
          booking_date?: string;
          status?: BookingStatus;
          cancellation_token?: string;
          
          service_type?: string;
          square_footage?: number;
          bedrooms?: number;
          bathrooms?: number;
          kitchens?: number;
          windows?: number;
          pet_hair_level?: string;
          
          has_basement?: boolean;
          has_ceiling_fans?: boolean;
          has_laundry_room?: boolean;
          
          staircases?: number;
          blinds_windows?: number;
          bedsheet_changes?: number;
          
          clean_fridge?: boolean;
          clean_oven?: boolean;
          
          furniture_cleaning?: FurnitureCleaningData;
          
          customer_name?: string;
          customer_email?: string;
          customer_phone?: string;
          customer_address?: string;
          parking_instructions?: string | null;
          access_details?: string | null;
          additional_notes?: string | null;
          
          estimated_subtotal?: number;
          billable_hours?: number;
          
          square_customer_id?: string | null;
          square_invoice_id?: string | null;
          square_invoice_number?: string | null;
          
          updated_at?: string;
          completed_at?: string | null;
          cancelled_at?: string | null;
          reminder_sent_at?: string | null;
        };
      };
    };
  };
}

// Convenience type aliases
export type Booking = Database['public']['Tables']['bookings']['Row'];
export type BookingInsert = Database['public']['Tables']['bookings']['Insert'];
export type BookingUpdate = Database['public']['Tables']['bookings']['Update'];

