export type NativeValidityCopy = {
  fieldRequired: string;
};

type ValidityTarget = {
  validity: Pick<ValidityState, "valueMissing">;
  setCustomValidity: (message: string) => void;
};

export function applyLocalizedNativeValidity(el: ValidityTarget, copy: NativeValidityCopy): void {
  if (el.validity.valueMissing) {
    el.setCustomValidity(copy.fieldRequired);
    return;
  }
  el.setCustomValidity("");
}

export function isNativeValidityControl(
  el: EventTarget | null,
): el is HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement {
  return el instanceof HTMLInputElement || el instanceof HTMLSelectElement || el instanceof HTMLTextAreaElement;
}
