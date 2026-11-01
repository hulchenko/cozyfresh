import { describe, expect, it } from "vitest";
import {
  NOT_CHOSEN,
  type MainFloorState,
  chooseMainFloor,
  toggleMainFloorArea,
} from "@/lib/main-floor";
import { MainFloorArea, MainFloorChoice } from "@/types/booking";

const WHOLE = [
  MainFloorArea.KITCHEN,
  MainFloorArea.LIVING_ROOM,
  MainFloorArea.DINING_ROOM,
  MainFloorArea.PANTRY,
  MainFloorArea.ENTRANCE_HALLWAYS,
];

describe("the main floor cards", () => {
  it("MF-01 start with nothing chosen and no areas", () => {
    expect(NOT_CHOSEN).toEqual({ choice: null, areas: [] });
  });

  it("MF-02 'Whole main floor' takes all five areas, in the table's order", () => {
    expect(chooseMainFloor(MainFloorChoice.WHOLE)).toEqual({
      choice: MainFloorChoice.WHOLE,
      areas: WHOLE,
    });
  });

  it("MF-03 'Pick areas' starts with all five ticked", () => {
    expect(chooseMainFloor(MainFloorChoice.PICK)).toEqual({
      choice: MainFloorChoice.PICK,
      areas: WHOLE,
    });
  });

  it("MF-04 'Skip main floor' takes no areas", () => {
    expect(chooseMainFloor(MainFloorChoice.SKIP)).toEqual({
      choice: MainFloorChoice.SKIP,
      areas: [],
    });
  });
});

describe("ticking tiles under 'Pick areas'", () => {
  const picking = chooseMainFloor(MainFloorChoice.PICK);

  it("MF-05 unticking one area stays on 'Pick areas' with the other four", () => {
    expect(toggleMainFloorArea(picking, MainFloorArea.PANTRY, false)).toEqual({
      choice: MainFloorChoice.PICK,
      areas: WHOLE.filter((area) => area !== MainFloorArea.PANTRY),
    });
  });

  it("MF-06 ticking the fifth area again switches to 'Whole main floor'", () => {
    const four = toggleMainFloorArea(picking, MainFloorArea.PANTRY, false);
    expect(toggleMainFloorArea(four, MainFloorArea.PANTRY, true)).toEqual({
      choice: MainFloorChoice.WHOLE,
      areas: WHOLE,
    });
  });

  it("MF-07 unticking the last area switches to 'Skip main floor'", () => {
    let state = picking;
    for (const area of WHOLE.slice(1)) {
      state = toggleMainFloorArea(state, area, false);
    }
    expect(state).toEqual({
      choice: MainFloorChoice.PICK,
      areas: [MainFloorArea.KITCHEN],
    });
    expect(toggleMainFloorArea(state, MainFloorArea.KITCHEN, false)).toEqual({
      choice: MainFloorChoice.SKIP,
      areas: [],
    });
  });

  it("MF-08 the areas stay in the table's order, whatever order they are ticked", () => {
    let state: MainFloorState = { choice: MainFloorChoice.PICK, areas: [] };
    state = toggleMainFloorArea(state, MainFloorArea.PANTRY, true);
    state = toggleMainFloorArea(state, MainFloorArea.KITCHEN, true);
    expect(state.areas).toEqual([MainFloorArea.KITCHEN, MainFloorArea.PANTRY]);
  });
});
