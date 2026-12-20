"use client";

/**
 * Marketplace service layer – the single integration point for the UI.
 *
 * This module decides at runtime which adapter to use based on
 * NEXT_PUBLIC_MARKETPLACE_MODE (default: "mock"; production: "api").
 *
 * - When mode is "mock": every call hits services/marketplace-mock.js,
 *   which reads/writes `fixure.mock.marketplace.v1` in localStorage
 *   (or stays in-memory if no browser).
 * - When mode is "api": every call hits services/marketplace-api.js,
 *   which uses the project's apiClient against NEXT_PUBLIC_API_BASE_URL.
 *
 * Important: The UI must never import from the adapters directly.
 * All components and pages import from @/features/marketplace/marketplace-service.
 *
 * Every function returns a plain POJO (no React, no refs). Shapes are
 * designed to match between the mock and real adapters so the service
 * can swap them without changing component code.
 */

import * as mockModule from "@/services/marketplace-mock";
import * as apiModule from "@/services/marketplace-api";

const defaultMode = process.env.NODE_ENV === "production" ? "api" : "mock";
const MODE = process.env.NEXT_PUBLIC_MARKETPLACE_MODE || defaultMode;

// Select the correct adapter based on mode
const mockAdapter = mockModule.marketplaceAdapter;
const apiAdapter = apiModule.marketplaceApiAdapter;

const adapter = MODE === "api" ? apiAdapter : mockAdapter;

export const marketplace = adapter;

export function getMode() {
  return MODE;
}

export function setMode(newMode) {
  process.env.NEXT_PUBLIC_MARKETPLACE_MODE = newMode;
}