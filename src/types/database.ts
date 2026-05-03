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
          kitchens: number;
          windows: number;
          pet_hair_level: string;
          has_basement: boolean;
          has_ceiling_fans: boolean;
          has_laundry_room: boolean;
          staircases: number;
          blinds_windows: number;
          bedsheet_changes: number;
          clean_fridge: boolean;
          clean_oven: boolean;
          furniture_cleaning: FurnitureCleaningData;
          customer_name: string;
          customer_email: string;
          customer_phone: string;
          customer_address: string;
          parking_instructions: string | null;
          access_details: string | null;
          additional_notes: string | null;
          estimated_subtotal: number;
          billable_hours: number;
          square_customer_id: string | null;
          square_invoice_id: string | null;
          square_invoice_number: string | null;
          created_at: string;
          updated_at: string;
          completed_at: string | null;
          cancelled_at: string | null;
          reminder_sent_at: string | null;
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
          created_at?: string;
          updated_at?: string;
          completed_at?: string | null;
          cancelled_at?: string | null;
          reminder_sent_at?: string | null;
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
