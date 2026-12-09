export type DeleteAccountDialogState = {
  confirmOpen: boolean;
  pending: boolean;
  deleteError: string | null;
};

/** Close the confirm dialog so the danger-zone error is visible after a failed delete. */
export function afterDeleteAccountFailure(errorMessage: string): DeleteAccountDialogState {
  return {
    confirmOpen: false,
    pending: false,
    deleteError: errorMessage,
  };
}
