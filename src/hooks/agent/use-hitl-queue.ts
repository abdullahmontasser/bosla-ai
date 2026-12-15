'use client'

import { useState, useCallback, useMemo, useRef } from 'react'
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
  const saving = useRef(new Set<string>())

  const enqueueApproval = useCallback(
    (toolName: string, toolCallId: string, callArgs: Record<string, unknown> = {}) => {
      const toolMeta = AGENT_TOOLS_REGISTRY[toolName]
      const targetPath =
        toolName === 'updateApplicationStage' && typeof callArgs.applicationId === 'string'
          ? `application:${callArgs.applicationId}`
          : (callArgs.targetPath as string) || 'summary'
      const targetLabel = (callArgs.targetLabel as string) || toolMeta?.label?.en || 'Section'
      const after = (callArgs.content as string) || (callArgs.newStage as string) || ''
      const before = adapter?.getCurrentSnapshot(targetPath)

      const request: HitlApprovalRequest = {
        toolCallId,
        toolName,
        actionTitle: toolMeta?.label?.[context.locale] || 'Update Section',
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
      if (!request || request.status !== 'pending' || saving.current.has(toolCallId)) return false

      if (request.context.entityId !== context.entityId) {
        const errorMsg = 'Entity mismatch: cannot apply mutation across different records'
        setApprovalQueue((prev) =>
          prev.map((req) =>
            req.toolCallId === toolCallId ? { ...req, isSaving: false, error: errorMsg } : req,
          ),
        )
        return false
      }

      if (
        adapter &&
        adapter.getCurrentSnapshot(request.proposedChanges.targetPath) !==
          request.proposedChanges.before
      ) {
        setApprovalQueue((prev) =>
          prev.map((req) =>
            req.toolCallId === toolCallId
              ? {
                  ...req,
                  error: 'The workbench changed. Reject this request and ask for a new proposal.',
                }
              : req,
          ),
        )
        return false
      }

      saving.current.add(toolCallId)
      setApprovalQueue((prev) =>
        prev.map((req) =>
          req.toolCallId === toolCallId ? { ...req, isSaving: true, error: undefined } : req,
        ),
      )

      try {
        if (!adapter) throw new Error('No workbench is connected to apply this change')
        await adapter.applyMutation(
          request.proposedChanges.targetPath,
          request.proposedChanges.after,
          request.toolName,
        )
        // Persistence has completed. A delivery failure must not undo the local view
        // of a change that is already saved.
        try {
          addToolOutput({
            tool: request.toolName as never,
            toolCallId,
            output: {
              approved: true,
              applied: true,
              targetPath: request.proposedChanges.targetPath,
            },
          })
        } catch (error) {
          console.error('Failed to deliver the saved tool result:', error)
        }

        setApprovalQueue((prev) =>
          prev.map((req) =>
            req.toolCallId === toolCallId ? { ...req, status: 'approved', isSaving: false } : req,
          ),
        )
        onStepComplete(toolCallId)
        return true
      } catch (err) {
        console.error('Failed to approve mutation:', err)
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
      } finally {
        saving.current.delete(toolCallId)
      }
    },
    [approvalQueue, context.entityId, adapter, addToolOutput, onStepComplete, onStepFail],
  )

  const rejectRequest = useCallback(
    async (toolCallId: string, reason?: string): Promise<boolean> => {
      const request = approvalQueue.find((req) => req.toolCallId === toolCallId)
      if (
        !request ||
        request.status !== 'pending' ||
        request.isSaving ||
        saving.current.has(toolCallId)
      )
        return false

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
