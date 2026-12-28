import { useRef } from 'react';

/** Closes a dialog on a click outside it. Selecting text and letting go outside must not count as one. */
export function useBackdropClose(onClose: () => void) {
  const startedOutside = useRef(false);
  return {
    onPointerDown: (event: React.PointerEvent<HTMLDialogElement>) => {
      startedOutside.current = event.target === event.currentTarget;
    },
    onClick: (event: React.MouseEvent<HTMLDialogElement>) => {
      if (startedOutside.current && event.target === event.currentTarget) onClose();
    },
  };
}
