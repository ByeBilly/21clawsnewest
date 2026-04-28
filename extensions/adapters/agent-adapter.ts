export interface AgentTask {
  agentId: string;
  goal: string;
  constraints?: string[];
}

export interface AgentResult {
  agentId: string;
  status: "success" | "failed" | "deferred";
  summary: string;
}

export interface AgentAdapter {
  dispatch(task: AgentTask): Promise<AgentResult>;
}
