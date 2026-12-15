import * as React from 'react'

export function useFixFeedback() {
  const [appliedFixesCount, setAppliedFixesCount] = React.useState<number>(0)
  const [activeFixMessage, setActiveFixMessage] = React.useState<string | null>(null)
  return { appliedFixesCount, setAppliedFixesCount, activeFixMessage, setActiveFixMessage }
}
