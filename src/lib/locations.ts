import locationData from "./locations.json";

export interface DistrictLocation {
  district: string;
  upazilas: string[];
}

export const locations = locationData as DistrictLocation[];
export const districts = locations.map((item) => item.district);

export function getUpazilas(district: string): string[] {
  return locations.find((item) => item.district === district)?.upazilas ?? [];
}

export const bloodGroups = ["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"] as const;
export const donationStatuses = ["pending", "inprogress", "done", "canceled"] as const;
