import { create } from 'zustand';

export type ConfirmOptions = {
  title: string;
  message: string;
  cancelLabel: string;
  confirmLabel: string;
  destructive?: boolean;
  onConfirm: () => void;
};

type ConfirmDialogState = {
  dialog: ConfirmOptions | null;
  close: () => void;
};

export const useConfirmDialogStore = create<ConfirmDialogState>()(set => ({
  dialog: null,
  close: () => set({ dialog: null }),
}));

export function showConfirm(dialog: ConfirmOptions) {
  useConfirmDialogStore.setState({ dialog });
}
