import "@testing-library/jest-dom";
import { TextDecoder, TextEncoder } from "node:util";

// jsdom doesn't provide these; react-router needs them.
Object.assign(globalThis, { TextEncoder, TextDecoder });

// Most tests cover the tenant features, which are switched off on the live site for now (src/features.ts).
// tests/CompanySite.test.tsx covers the site as visitors see it, with them off.
import { features } from "../src/features";
features.tenantAccounts = true;
