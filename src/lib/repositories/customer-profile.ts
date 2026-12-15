import {
  initialCustomerProfile,
} from "@/lib/portal-data";
import type { CustomerProfile } from "@/lib/portal-types";
import {
  readStoredProfile,
  saveStoredProfile,
  subscribeToPortalStorage,
} from "@/lib/portal-storage";

export interface CustomerProfileRepository {
  get(): Promise<CustomerProfile>;
  save(profile: CustomerProfile): Promise<void>;
  subscribe?(onChange: () => void): () => void;
}

export const mockCustomerProfileRepository: CustomerProfileRepository = {
  get: async () =>
    (await readStoredProfile()) ?? initialCustomerProfile,
  save: saveStoredProfile,
  subscribe: subscribeToPortalStorage,
};

export const customerProfileRepository = mockCustomerProfileRepository;
