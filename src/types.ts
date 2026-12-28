export type Pond = {
  id: string;
  name: string;
  type: string;
  species: string;
  fishCount: number;
  length: string;
  width: string;
  depth: string;
  status: string;
  photoUri?: string;
  stockedAt?: string;
};

export type AlertItem = {
  id: string;
  title: string;
  detail: string;
  category: "Critical" | "Warning" | "Information";
  read: boolean;
  createdAt: string;
};

export type UserProfile = {
  fullName: string;
  email: string;
  phone: string;
  country: string;
  units: "Metric" | "Imperial";
};

export type Farm = {
  name: string;
  location: string;
  operation: string;
  size: string;
  waterSources: string[];
  treatmentFacility: boolean;
  photoUri?: string;
};

export type FarmRecord = {
  id: string;
  type: string;
  pondId: string;
  createdAt: string;
  [key: string]: string;
};
