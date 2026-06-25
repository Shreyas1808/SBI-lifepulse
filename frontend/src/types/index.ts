export interface Transaction {
  _id?: string;
  user_id: string;
  date: string;
  category: string;
  amount: number;
  type: 'income' | 'expense';
  description: string;
}

export interface Goal {
  _id?: string;
  user_id: string;
  goal_name: string;
  target_amount: number;
  current_amount: number;
  deadline: string;
  status: 'active' | 'completed' | 'paused';
}

export interface Notification {
  _id: string;
  user_id: string;
  title: string;
  message: string;
  priority: 'low' | 'medium' | 'high';
  timestamp: string;
  is_read: boolean;
}

export interface RecommendationCard {
  type: string;
  title: string;
  recommendation: string;
  risk_level?: string;
}

export interface TimelineItem {
  date: string;
  event: string;
  recommendation: string;
}

export interface DashboardSummary {
  financial_score: number;
  current_life_event: string;
  recommendations: RecommendationCard[];
  // Analytics
  average_monthly_spending: number;
  savings_rate: number;
  highest_spending_category: string;
  emergency_fund_score: number;
  financial_wellness_score: number;
  // Widgets
  net_worth_estimate: number;
  monthly_savings: number;
  goal_completion_rate: number;
  investment_readiness_score: number;
  // Insights
  insights: string[];
}

export interface LifeEventResult {
  event: string;
  confidence: number;
  reason: string;
}

export interface BudgetAnalysisResult {
  financial_score: number;
  savings_rate: number;
  monthly_expense: number;
  emergency_fund_score: number;
}

export interface InvestmentResult {
  recommendation: string;
  risk_level: string;
}

export interface InsuranceResult {
  insurance: string;
  reason: string;
}

export interface OrchestratorResponse {
  user_id: string;
  timestamp: string;
  life_event: LifeEventResult;
  budget_analysis: BudgetAnalysisResult;
  investment_recommendation: InvestmentResult;
  insurance_recommendation: InsuranceResult;
  timeline?: TimelineItem[];
}

export interface ChatMessage {
  id?: string;
  user_id: string;
  message: string;
  response: string;
  timestamp: string;
}

export interface TimelineEvent {
  _id: string;
  user_id: string;
  event_name: string;
  event_type: string;
  recommendation: string;
  timestamp: string;
  priority: 'low' | 'medium' | 'high' | 'Low' | 'Medium' | 'High';
  agent_source: string;
  confidence_score: number;
}

export interface AgentInsights {
  life_event: {
    event: string;
    confidence: string;
    reason: string;
  };
  budget_agent: {
    financial_score: number;
    savings_rate: string;
    emergency_fund_score: number;
    monthly_expense: number;
  };
  investment_agent: {
    risk_level: string;
    recommendation: string;
    expected_investment: string;
  };
  insurance_agent: {
    recommendation: string;
    reason: string;
  };
}

export interface FutureProjection {
  year: string;
  milestone: string;
  description: string;
}

export interface DigitalTwin {
  _id: string;
  user_id: string;
  risk_profile: string;
  financial_score: number;
  investment_readiness: number;
  insurance_readiness: number;
  current_life_event: string;
  savings_rate: number;
  emergency_fund_score: number;
  monthly_income: number;
  monthly_expense: number;
  net_worth_estimate: number;
  recommended_sip: number;
  goal_completion_rate: number;
  summary: string;
  future_projection: FutureProjection[];
  timestamp: string;
}

