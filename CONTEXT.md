# Booking

How a customer books a cleaning visit, and which days can take that visit.

## Language

### Days

**Closed day**:
A bookable day that does not take a new booking. It has an active booking, or it is a **busy day**.
_Avoid_: Unavailable date, calendar day status

**Busy day**:
A **closed day** that an admin set by hand. It holds no booking.
_Avoid_: Manual block, blocked day, day block

**Open day**:
A bookable day that is not a **closed day**.
_Avoid_: Free day, available date

**Next available day**:
The earliest **open day**. There is no **next available day** when no **open day** exists.
_Avoid_: Earliest slot, first opening
