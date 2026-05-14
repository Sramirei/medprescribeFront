export const queryKeys = {
  // Auth
  profile: ["auth", "profile"] as const,

  // Users
  users: (params?: Record<string, unknown>) =>
    params ? ["users", params] : ["users"],
  user: (id: string) => ["users", id] as const,

  // Doctors
  doctors: (params?: Record<string, unknown>) =>
    params ? ["doctors", params] : ["doctors"],
  doctor: (id: string) => ["doctors", id] as const,

  // Patients
  patients: (params?: Record<string, unknown>) =>
    params ? ["patients", params] : ["patients"],
  patient: (id: string) => ["patients", id] as const,

  // Prescriptions
  prescriptions: (params?: Record<string, unknown>) =>
    params ? ["prescriptions", params] : ["prescriptions"],
  prescription: (id: string) => ["prescriptions", id] as const,

  // Admin
  adminMetrics: ["admin", "metrics"] as const,
};
