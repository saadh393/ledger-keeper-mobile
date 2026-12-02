import { Redirect } from 'expo-router';
import * as React from 'react';
import { AssistantScreen } from '@/features/assistant/components/assistant-screen';
import { getRouteDecision, useAuthStatus } from '@/features/auth';

export default function AssistantRoute() {
  const decision = getRouteDecision(useAuthStatus(), '(app)');

  if (!decision.canRender)
    return decision.redirect ? <Redirect href={decision.redirect} /> : null;
  return <AssistantScreen />;
}
