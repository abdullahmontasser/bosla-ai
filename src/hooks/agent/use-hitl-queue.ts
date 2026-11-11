'use client'

import { useState, useCallback, useMemo } from 'react'
import type { HitlApprovalRequest, WorkbenchAgentAdapter, AgentContextPayload } from '@/types/agent'
import { AGENT_TOOLS_REGISTRY } from '@/types/agent'

export function useHitlQueue(
  adapter: WorkbenchAgentAdapter | undefined,
  context: AgentContextPayload,
  addToolOutput: (args: { tool: never; toolCallId: string; output: unknown }) => void,
  onStepComplete: (toolCallId: string) => void,
  onStepFail: (toolCallId: string, err: string) => void,
) {
  const [approvalQueue, setApprovalQueue] = useState<HitlApprovalRequest[]>([])

  const enqueueApproval = useCallback(
    (toolName: string, toolCallId: string, callArgs: Record<string, unknown> = {}) => {
      const toolMeta = AGENT_TOOLS_REGISTRY[toolName]
      const targetPath = (callArgs.targetPath as string) || 'summary'
      const targetLabel = (callArgs.targetLabel as string) || toolMeta?.label?.en || 'Section'
      const after = (callArgs.content as string) || (callArgs.newStage as string) || ''
      const before = adapter?.getCurrentSnapshot(targetPath)

      const request: HitlApprovalRequest = {
        toolCallId,
        toolName,
        actionTitle:
          (callArgs.actionTitle as string) || toolMeta?.label?.[context.locale] || 'Update Section',
        description: (callArgs.description as string) || `Apply proposed update to ${targetLabel}`,
        proposedChanges: { targetLabel, targetPath, before, after },
        status: 'pending',
        context: { ...context },
      }

      setApprovalQueue((prev) => {
        if (prev.some((req) => req.toolCallId === toolCallId)) return prev
        return [...prev, request]
      })

      return request
    },
    [adapter, context],
  )

  const approveRequest = useCallback(
    async (toolCallId: string): Promise<boolean> => {
      const request = approvalQueue.find((req) => req.toolCallId === toolCallId)
      if (!request) return false

      if (
        request.context.entityId &&
        context.entityId &&
        request.context.entityId !== context.entityId
      ) {
        const errorMsg = 'Entity mismatch: cannot apply mutation across different records'
        setApprovalQueue((prev) =>
          prev.map((req) =>
            req.toolCallId === toolCallId ? { ...req, isSaving: false, error: errorMsg } : req,
          ),
        )
        return false
      }

      setApprovalQueue((prev) =>
        prev.map((req) =>
          req.toolCallId === toolCallId ? { ...req, isSaving: true, error: undefined } : req,
        ),
      )

      let rollbackFn: (() => void) | undefined

      try {
        if (adapter) {
          const result = await adapter.applyMutation(
            request.proposedChanges.targetPath,
            request.proposedChanges.after,
          )
          rollbackFn = result?.rollback
        }

        addToolOutput({
          tool: request.toolName as never,
          toolCallId,
          output: { approved: true, applied: true, targetPath: request.proposedChanges.targetPath },
        })

        setApprovalQueue((prev) =>
          prev.map((req) =>
            req.toolCallId === toolCallId ? { ...req, status: 'approved', isSaving: false } : req,
          ),
        )
        onStepComplete(toolCallId)
        return true
      } catch (err) {
        console.error('Failed to approve mutation:', err)
        if (rollbackFn) {
          try {
            rollbackFn()
          } catch {
            // ignore rollback failure
          }
        }

        const msg = err instanceof Error ? err.message : 'Failed to apply update'
        setApprovalQueue((prev) =>
          prev.map((req) =>
            req.toolCallId === toolCallId
              ? { ...req, status: 'pending', isSaving: false, error: msg }
              : req,
          ),
        )
        onStepFail(toolCallId, msg)
        return false
      }
    },
    [approvalQueue, context.entityId, adapter, addToolOutput, onStepComplete, onStepFail],
  )

  const rejectRequest = useCallback(
    async (toolCallId: string, reason?: string): Promise<boolean> => {
      const request = approvalQueue.find((req) => req.toolCallId === toolCallId)
      if (!request) return false

      try {
        addToolOutput({
          tool: request.toolName as never,
          toolCallId,
          output: { approved: false, reason: reason || 'rejected_by_user' },
        })

        setApprovalQueue((prev) =>
          prev.map((req) =>
            req.toolCallId === toolCallId ? { ...req, status: 'rejected', isSaving: false } : req,
          ),
        )
        onStepComplete(toolCallId)
        return true
      } catch (err) {
        console.error('Failed to reject tool request:', err)
        return false
      }
    },
    [approvalQueue, addToolOutput, onStepComplete],
  )

  const activeApproval = useMemo(() => {
    return approvalQueue.find((req) => req.status === 'pending')
  }, [approvalQueue])

  return {
    approvalQueue,
    setApprovalQueue,
    activeApproval,
    enqueueApproval,
    approveRequest,
    rejectRequest,
  }
}
