import { CATALOG, PROVIDERS } from './models';
import type { CatalogModel, ProviderId, ProviderInfo } from './types';

export * from './types';
export * from './quality';
export { CATALOG, PROVIDERS } from './models';

export function getProvider(id: ProviderId): ProviderInfo | undefined {
  return PROVIDERS.find((p) => p.id === id);
}

export function getModel(id: string): CatalogModel | undefined {
  return CATALOG.find((m) => m.id === id);
}

export function getProviderModels(provider: ProviderId): CatalogModel[] {
  return CATALOG.filter((m) => m.provider === provider);
}

/** A model can only be analyzed when its prices are verified. */
export function hasVerifiedPricing(model: CatalogModel): boolean {
  return model.pricingStatus === 'verified' && model.pricing !== null;
}