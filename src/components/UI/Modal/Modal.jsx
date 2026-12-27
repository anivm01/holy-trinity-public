import { useLayoutEffect, useRef } from "react";
import { CloseIcon } from "../../../assets/svg";
import { useLanguage } from "../../../utils/LanguageContext";
import "./Modal.scss";

const Modal = ({ visible, setVisible, label, media = false, children }) => {
  const dialogRef = useRef(null);
  const language = useLanguage();

  useLayoutEffect(() => {
    if (!visible) return;
    const dialog = dialogRef.current;
    dialog.showModal();
    // Keep Escape in the parent page until the user interacts with the player.
    if (media) dialog.focus();
    return () => dialog.close();
  }, [visible, media]);

  if (!visible) return null;
  const close = () => setVisible(false);

  return (
    <dialog
      ref={dialogRef}
      className="modal"
      aria-label={label}
      onCancel={close}
      onClick={(event) => {
        if (event.target === event.currentTarget) close();
      }}
    >
      <div className="modal__container">
        {!media && (
          <button
            type="button"
            className="modal__close"
            aria-label={language === "bg" ? "Затвори" : "Close"}
            onClick={close}
          >
            <CloseIcon className="modal__x" />
          </button>
        )}
        {children}
      </div>
    </dialog>
  );
};

export default Modal;
