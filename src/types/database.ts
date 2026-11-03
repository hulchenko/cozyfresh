import type { City } from "@/types/booking";

export type BookingStatus = "active" | "completed" | "cancelled";

interface FurnitureCleaningData {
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
          id: string;
          booking_date: string;
          status: BookingStatus;
          cancellation_token: string;
          service_type: string;
          square_footage: number;
          bedrooms: number;
          bathrooms: number;
          main_floor: string[];
          windows: number;
          pet_hair_level: string;
          frequency: string;
          start_hour: number;
          has_basement: boolean;
          has_laundry_room: boolean;
          staircases: number;
          blinds_windows: number;
          bedsheet_changes: number;
          fridge: string;
          custom_service_description: string;
          custom_service_minutes: number;
          clean_oven: boolean;
          furniture_cleaning: FurnitureCleaningData;
          customer_name: string;
          customer_email: string;
          customer_phone: string;
          customer_address: string;
          parking_instructions: string | null;
          access_details: string | null;
          additional_notes: string | null;
          billable_hours: number;
          created_at: string;
          updated_at: string;
          completed_at: string | null;
          cancelled_at: string | null;
          reminder_sent_at: string | null;
          city: City | null;
          travel_fee_cents: number;
          estimated_subtotal_cents: number;
          gst_cents: number;
          estimated_total_cents: number;
          confirmation_sent_at: string | null;
          admin_notified_at: string | null;
          late_cancellation: boolean;
        };
        Insert: {
          id?: string;
          booking_date: string;
          status: BookingStatus;
          cancellation_token: string;
          service_type: string;
          square_footage: number;
          bedrooms: number;
          bathrooms: number;
          main_floor?: string[];
          windows?: number;
          pet_hair_level: string;
          frequency?: string;
          start_hour?: number;
          has_basement?: boolean;
          has_laundry_room?: boolean;
          staircases?: number;
          blinds_windows?: number;
          bedsheet_changes?: number;
          fridge?: string;
          custom_service_description?: string;
          custom_service_minutes?: number;
          clean_oven?: boolean;
          furniture_cleaning?: FurnitureCleaningData;
          customer_name: string;
          customer_email: string;
          customer_phone: string;
          customer_address: string;
          parking_instructions?: string | null;
          access_details?: string | null;
          additional_notes?: string | null;
          billable_hours: number;
          created_at?: string;
          updated_at?: string;
          completed_at?: string | null;
          cancelled_at?: string | null;
          reminder_sent_at?: string | null;
          city?: City | null;
          travel_fee_cents: number;
          estimated_subtotal_cents: number;
          gst_cents: number;
          estimated_total_cents: number;
          confirmation_sent_at?: string | null;
          admin_notified_at?: string | null;
          late_cancellation?: boolean;
        };
        Update: Partial<Database["public"]["Tables"]["bookings"]["Insert"]>;
      };
      keepalive: {
        Row: { id: string; created_at: string };
        Insert: { id?: string; created_at?: string };
        Update: { created_at?: string };
      };
      manual_day_blocks: {
        Row: {
          id: string;
          booking_date: string;
          note: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          booking_date: string;
          note?: string | null;
          created_at?: string;
        };
        Update: Partial<
          Database["public"]["Tables"]["manual_day_blocks"]["Insert"]
        >;
      };
    };
  };
}

export type Booking = Database["public"]["Tables"]["bookings"]["Row"];
export type BookingInsert = Database["public"]["Tables"]["bookings"]["Insert"];
export type BookingUpdate = Database["public"]["Tables"]["bookings"]["Update"];
export type ManualDayBlock =
  Database["public"]["Tables"]["manual_day_blocks"]["Row"];
export type ManualDayBlockInsert =
  Database["public"]["Tables"]["manual_day_blocks"]["Insert"];
