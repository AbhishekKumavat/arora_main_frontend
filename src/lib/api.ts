// API client for connecting to FastAPI backend
const API_BASE_URL = "http://localhost:8000";

export interface DashboardData {
  total_suppliers: number;
  monthly_procurement: string;
  monthly_procurement_value: number;
  estimated_annual_loss: number;
  estimated_annual_loss_formatted: string;
  suppliers_at_risk: number;
  top5_worst_suppliers: Array<{
    supplier_id: string;
    supplier_name: string;
    overall_score: number;
    total_loss: number;
    total_loss_formatted: string;
    short_delivery_percentage: number;
    late_delivery_percentage: number;
    status: string;
  }>;
  loss_breakdown: {
    short_delivery: { amount: number; formatted: string; percentage: number };
    customer_returns: { amount: number; formatted: string; percentage: number };
    price_overcharging: { amount: number; formatted: string; percentage: number };
  };
}

export interface Supplier {
  supplier_id: string;
  supplier_name: string;
  overall_score: number;
  total_loss: number;
  total_loss_formatted: string;
  short_delivery_percentage: number;
  late_delivery_percentage: number;
  rejection_percentage: number;
  status: "red" | "yellow" | "green";
  total_returns_count: number;
}

export interface SuppliersResponse {
  total_count: number;
  suppliers: Supplier[];
}

export interface SupplierDetails {
  supplier_id: string;
  supplier_name: string;
  overall_score: number;
  status: string;
  scorecard_metrics: {
    short_delivery_percentage: number;
    late_delivery_percentage: number;
    average_days_late: number;
    rejection_percentage: number;
    total_returns_count: number;
  };
  financial_impact: {
    short_delivery_loss: { amount: number; formatted: string };
    customer_returns_loss: { amount: number; formatted: string };
    price_overcharging: { amount: number; formatted: string };
    total_loss: { amount: number; formatted: string };
  };
  supplier_info: {
    material_categories: string;
    city: string;
    years_of_relationship: number;
    contact_name: string;
    credit_days_agreed: number;
  };
  monthly_performance: Array<{
    month: string;
    order_count: number;
    total_value: number;
    avg_unit_price: number;
  }>;
  recent_transactions: Array<{
    po_id: string;
    po_date: string;
    material_id: string;
    quantity_ordered: number;
    unit_price: number;
    delivery_promised: string;
    payment_terms_days: number;
  }>;
  total_transactions: number;
}

export interface NegotiationBrief {
  supplier_id: string;
  supplier_name: string;
  relationship_years: number;
  date: string;
  performance_summary: {
    short_delivery_percentage: number;
    late_delivery_percentage: number;
    quality_rejection_percentage: number;
    customer_returns_count: number;
    average_days_late: number;
  };
  financial_impact: {
    short_delivery_loss: string;
    price_overcharging: string;
    customer_returns: string;
    total_loss: string;
  };
  demands: string[];
  market_price_comparison: Array<{
    material: string;
    their_price: string;
    market_rate: string;
    difference: string;
  }>;
  our_position: {
    payment_on_time_percentage: number;
    continuation_terms: string;
    ultimatum_days: number;
    order_reduction_percentage: number;
  };
}

export interface Recommendation {
  rank: number;
  replace_supplier: {
    supplier_id: string;
    supplier_name: string;
    overall_score: number;
    total_loss: string;
    short_delivery_percentage: number;
    late_delivery_percentage: number;
    rejection_percentage: number;
  };
  replacement_supplier: {
    supplier_id: string;
    supplier_name: string;
    overall_score: number;
    total_loss: string;
  };
  reason: string;
  expected_annual_savings: string;
  expected_annual_savings_value: number;
}

export interface RecommendationsResponse {
  total_recommendations: number;
  recommendations: Recommendation[];
  total_expected_annual_savings: string;
  total_expected_annual_savings_value: number;
  implementation_timeline: Array<{
    phase: string;
    action: string;
  }>;
}

// API Functions
export async function fetchDashboard(): Promise<DashboardData> {
  const response = await fetch(`${API_BASE_URL}/api/dashboard`);
  if (!response.ok) {
    throw new Error(`Failed to fetch dashboard: ${response.statusText}`);
  }
  return response.json();
}

export async function fetchSuppliers(status?: string): Promise<SuppliersResponse> {
  const url = status
    ? `${API_BASE_URL}/api/suppliers?status=${status}`
    : `${API_BASE_URL}/api/suppliers`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch suppliers: ${response.statusText}`);
  }
  return response.json();
}

export async function fetchSupplierDetails(supplierId: string): Promise<SupplierDetails> {
  const response = await fetch(`${API_BASE_URL}/api/suppliers/${supplierId}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch supplier details: ${response.statusText}`);
  }
  return response.json();
}

export async function fetchNegotiationBrief(supplierId: string): Promise<NegotiationBrief> {
  const response = await fetch(`${API_BASE_URL}/api/negotiation-brief/${supplierId}`);
  if (!response.ok) {
    throw new Error(`Failed to fetch negotiation brief: ${response.statusText}`);
  }
  return response.json();
}

export async function fetchRecommendations(): Promise<RecommendationsResponse> {
  const response = await fetch(`${API_BASE_URL}/api/recommendations`);
  if (!response.ok) {
    throw new Error(`Failed to fetch recommendations: ${response.statusText}`);
  }
  return response.json();
}

// Test connection
export async function testConnection(): Promise<boolean> {
  try {
    const response = await fetch(`${API_BASE_URL}/`);
    return response.ok;
  } catch (error) {
    console.error("API connection test failed:", error);
    return false;
  }
}

// Utility function to format Indian Rupees
export function formatINR(n: number): string {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(2)} Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(2)} L`;
  if (n >= 1000) return `₹${(n / 1000).toFixed(1)}K`;
  return `₹${n}`;
}
