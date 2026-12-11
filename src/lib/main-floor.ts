import { sortMainFloor } from "@/lib/booking-wording";
import { MainFloorArea, MainFloorChoice } from "@/types/booking";

export interface MainFloorState {
  /** Null until the customer chooses a card. */
  choice: MainFloorChoice | null;
  areas: MainFloorArea[];
}

const WHOLE_FLOOR = Object.values(MainFloorArea);

export const NOT_CHOSEN: MainFloorState = { choice: null, areas: [] };

/** The state after the customer taps one of the three cards. */
export function chooseMainFloor(choice: MainFloorChoice): MainFloorState {
  return {
    choice,
    areas: choice === MainFloorChoice.SKIP ? [] : WHOLE_FLOOR,
  };
}

/**
 * The state after a tile under "Pick areas" is ticked or unticked. All five
 * ticked is the whole floor, and none ticked is skipping it.
 */
export function toggleMainFloorArea(
  state: MainFloorState,
  area: MainFloorArea,
  checked: boolean
): MainFloorState {
  const areas = sortMainFloor(
    checked
      ? [...state.areas, area]
      : state.areas.filter((picked) => picked !== area)
  );
  if (areas.length === WHOLE_FLOOR.length) {
    return { choice: MainFloorChoice.WHOLE, areas };
  }
  if (areas.length === 0) {
    return { choice: MainFloorChoice.SKIP, areas };
  }
  return { choice: MainFloorChoice.PICK, areas };
}
