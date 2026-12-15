export type ToolStepStatus = 'idle' | 'calling' | 'awaiting_approval' | 'completed' | 'failed'

export interface AgentToolStep {
  toolCallId: string
  toolName: string
  args: Record<string, unknown>
  status: ToolStepStatus
  result?: unknown
  error?: string
  startedAt: number
  approvalRequestedAt?: number
  completedAt?: number
}

export type MemoryCategory = 'skill' | 'target_role' | 'salary' | 'experience' | 'preference'

export interface MemoryFact {
  id: string
  category: MemoryCategory
  key: string
  value: string
  status: 'pending' | 'accepted' | 'rejected'
  sourceMessageId?: string
  createdAt: string
  isSaving?: boolean
  error?: string
}

export interface ProposedChanges {
  targetLabel: string
  targetPath: string
  before?: string
  after: string
  baseRevision?: string
}

export interface AgentContextPayload {
  page: 'tailor' | 'prep' | 'tracker' | 'workspace'
  locale: 'ar' | 'en'
  entityId?: string
  activeJobId?: string
}

export interface HitlApprovalRequest {
  toolCallId: string
  toolName: string
  actionTitle: string
  description: string
  proposedChanges: ProposedChanges
  status: 'pending' | 'approved' | 'rejected'
  isSaving?: boolean
  error?: string
  context: AgentContextPayload
}

export interface WorkbenchAgentAdapter {
  getCurrentSnapshot: (targetPath: string) => string | undefined
  applyMutation: (
    targetPath: string,
    value: string,
    toolName?: string,
  ) => Promise<{ rollback: () => void }>
  saveMemoryFact?: (fact: MemoryFact) => Promise<void>
}

export interface ToolMetadata {
  toolName: string
  label: { ar: string; en: string }
  isMutating: boolean
  directionalIcon?: boolean
}

export const AGENT_TOOLS_REGISTRY: Record<string, ToolMetadata> = {
  inspectResumeSummary: {
    toolName: 'inspectResumeSummary',
    label: { ar: 'قراءة ملخص السيرة', en: 'Read resume summary' },
    isMutating: false,
  },
  inspectJobPosting: {
    toolName: 'inspectJobPosting',
    label: {
      ar: 'فحص إعلان الوظيفة',
      en: 'Inspect Job Posting',
    },
    isMutating: false,
    directionalIcon: false,
  },
  tailorResumeSection: {
    toolName: 'tailorResumeSection',
    label: {
      ar: 'تخصيص قسم بالسيرة الذاتية',
      en: 'Tailor Resume Section',
    },
    isMutating: true,
    directionalIcon: true,
  },
  saveMemoryFact: {
    toolName: 'saveMemoryFact',
    label: {
      ar: 'حفظ معلومة مهنية للملف',
      en: 'Save Career Memory Fact',
    },
    isMutating: false,
    directionalIcon: false,
  },
  suggestInterviewQuestions: {
    toolName: 'suggestInterviewQuestions',
    label: {
      ar: 'اقتراح أسئلة المقابلة',
      en: 'Suggest Interview Questions',
    },
    isMutating: false,
    directionalIcon: false,
  },
  updateApplicationStage: {
    toolName: 'updateApplicationStage',
    label: {
      ar: 'تحديث مرحلة التقديم',
      en: 'Update Application Stage',
    },
    isMutating: true,
    directionalIcon: true,
  },
}
