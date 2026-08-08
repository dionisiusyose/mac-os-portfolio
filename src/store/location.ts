import { locations } from "#constants/index";
import { create } from "zustand";
import { immer } from "zustand/middleware/immer";

const DEFAULT_LOCATION = locations.work;

export type LocationKey = keyof typeof locations;
export type LocationValue = (typeof locations)[LocationKey];
type ChildItem = NonNullable<LocationValue["children"]>[number];
export type FolderChildItem = Extract<ChildItem, { children: unknown[] }>;
export type ActiveLocationValue = LocationValue | FolderChildItem;

interface LocationStore {
  activeLocation: ActiveLocationValue;
  setActiveLocation: (location: ActiveLocationValue | null) => void;
  resetActiveLocation: () => void;
}

const useLocationStore = create<LocationStore>()(
  immer((set) => ({
    activeLocation: DEFAULT_LOCATION,
    setActiveLocation: (location: ActiveLocationValue | null = null) =>
      set((state) => {
        state.activeLocation = location ?? DEFAULT_LOCATION;
      }),

    resetActiveLocation: () =>
      set((state) => {
        state.activeLocation = DEFAULT_LOCATION;
      }),
  })),
);

export default useLocationStore;
