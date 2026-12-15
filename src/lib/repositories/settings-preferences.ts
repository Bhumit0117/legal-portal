import { initialPortalPreferences } from "@/lib/portal-data";
import type { PortalPreferences } from "@/lib/portal-types";
import {
  readStoredPreferences,
  saveStoredPreferences,
  subscribeToPortalStorage,
} from "@/lib/portal-storage";

export interface SettingsPreferencesRepository {
  get(): Promise<PortalPreferences>;
  save(preferences: PortalPreferences): Promise<void>;
  subscribe?(onChange: () => void): () => void;
}

export const mockSettingsPreferencesRepository: SettingsPreferencesRepository = {
  get: async () =>
    (await readStoredPreferences()) ?? initialPortalPreferences,
  save: saveStoredPreferences,
  subscribe: subscribeToPortalStorage,
};

export const settingsPreferencesRepository =
  mockSettingsPreferencesRepository;
