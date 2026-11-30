export interface Customer {
  firstName: string;
  lastName: string;
  postalCode: string;
}

/**
 * Builds checkout customer data. A unique suffix per call keeps data
 * distinguishable in traces/screenshots when tests run in parallel.
 */
export function buildCustomer(overrides: Partial<Customer> = {}): Customer {
  const suffix = `${Date.now().toString(36)}${Math.floor(Math.random() * 1000)}`;
  return {
    firstName: `Ada${suffix}`,
    lastName: `Lovelace${suffix}`,
    postalCode: '110111',
    ...overrides,
  };
}
