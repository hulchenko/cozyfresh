ALTER TABLE bookings
  DROP COLUMN IF EXISTS square_customer_id,
  DROP COLUMN IF EXISTS square_invoice_id,
  DROP COLUMN IF EXISTS square_invoice_number;
