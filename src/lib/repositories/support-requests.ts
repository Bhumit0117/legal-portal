import { supportRequests as mockSupportRequests } from "@/lib/portal-data";
import type { SupportRequest } from "@/lib/portal-types";
import {
  readStoredSupportRequests,
  saveStoredSupportRequests,
  subscribeToPortalStorage,
} from "@/lib/portal-storage";

export interface SupportRequestsRepository {
  list(): Promise<readonly SupportRequest[]>;
  save(requests: readonly SupportRequest[]): Promise<void>;
  subscribe?(onChange: () => void): () => void;
}

export const mockSupportRequestsRepository: SupportRequestsRepository = {
  list: async () => {
    if (typeof window === "undefined") {
      return mockSupportRequests;
    }
    return (await readStoredSupportRequests()) ?? mockSupportRequests;
  },
  save: saveStoredSupportRequests,
  subscribe: subscribeToPortalStorage,
};

export const supportRequestsRepository = mockSupportRequestsRepository;
