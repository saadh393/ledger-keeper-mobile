import { Redirect } from 'expo-router';
import * as React from 'react';
import { getRouteDecision, useAuthStatus } from '@/features/auth';
import { InstallmentPaymentsRoute } from '@/features/installments/components/installment-payments-route';

export default function InstallmentPaymentsPage() {
  const decision = getRouteDecision(useAuthStatus(), '(app)');

  if (!decision.canRender)
    return decision.redirect ? <Redirect href={decision.redirect} /> : null;
  return <InstallmentPaymentsRoute />;
}
