import { reconcileEmittedText } from '@/components/ui/reconcile-emitted-text';

describe('reconcileEmittedText', () => {
  it('treats a value the input just emitted as its own', () => {
    expect(reconcileEmittedText(['I', 'In'], 'In')).toEqual({ pending: [], external: false });
  });

  it('keeps later emissions while the parent catches up', () => {
    expect(reconcileEmittedText(['I', 'In', 'Ins'], 'I')).toEqual({ pending: ['In', 'Ins'], external: false });
  });

  it('flags a value the input never emitted as an external change', () => {
    expect(reconcileEmittedText(['I', 'In'], '')).toEqual({ pending: [], external: true });
  });
});
