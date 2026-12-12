import type { VehicleTaxEstimateErrorBody, VehicleTaxEstimateHttpResponse, VehicleTaxEstimateRequestLike, VehicleTaxEstimateSuccessBody } from "./vehicleTaxEstimateApi.d.mts";
import type { VehicleTaxCalculationResult } from "./vehicleTaxCalculationOrchestrator.d.mts";
import type { VehicleTaxCaseFile } from "./vehicleTaxCaseFile.d.mts";
import type { VehicleTaxEstimateOptions } from "./vehicleTaxEstimateApi.d.mts";

export declare const VEHICLE_TAX_ACTION_MAX_STRUCTURE_DEPTH: 64;
export declare const VEHICLE_TAX_ACTION_MAX_STRUCTURE_NODES: 20000;

export interface VehicleTaxActionApiConfig {
  apiKey?: string;
  maxBodyBytes?: number;
  timeoutMs?: number;
  createRequestId?: () => string;
  buildVehicleTaxCaseFromActionDto?: (dto: unknown) => { caseFile: VehicleTaxCaseFile; options: VehicleTaxEstimateOptions };
  calculateVehicleTaxCase?: (caseFile: VehicleTaxCaseFile, options: VehicleTaxEstimateOptions) => Promise<VehicleTaxCalculationResult> | VehicleTaxCalculationResult;
}

type RegistrationCostItem = "iedmt" | "ivtm" | "dgt_registration_fee";

export interface VehicleRegistrationCostSummary {
  status: "estimated_total" | "subtotal" | "pending";
  lineItems: Array<{ id: RegistrationCostItem; amount: number | null; referenceYear: number | null }>;
  missingItems: RegistrationCostItem[];
  total: number | null;
  subtotal: number | null;
  managementFee: number | null;
  budgetTotal: number | null;
}

export interface VehicleTaxActionSuccessBody extends VehicleTaxEstimateSuccessBody {
  data: VehicleTaxCalculationResult & { registrationCostSummary: VehicleRegistrationCostSummary };
}

export declare function handleVehicleTaxActionRequest(req: VehicleTaxEstimateRequestLike, config?: VehicleTaxActionApiConfig): Promise<Omit<VehicleTaxEstimateHttpResponse, "body"> & { body: VehicleTaxActionSuccessBody | VehicleTaxEstimateErrorBody }>;
