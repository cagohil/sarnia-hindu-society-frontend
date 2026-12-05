import { createContext, useCallback, useContext, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Modal from "react-bootstrap/Modal";
import Spinner from "react-bootstrap/Spinner";

export function PageHeader({ title, subtitle, actions, back }) {
  return (
    <div className="adm-page-head">
      <div>
        {back && (
          <Link to={back.to} className="adm-back">
            <i className="fa-solid fa-arrow-left"></i> {back.label}
          </Link>
        )}
        <h1>{title}</h1>
        {subtitle && <p>{subtitle}</p>}
      </div>
      {actions && <div className="adm-page-head__actions">{actions}</div>}
    </div>
  );
}

export function Loading({ label = "Loading…" }) {
  return (
    <div className="adm-loading" role="status">
      <div className="text-center">
        <Spinner animation="border" style={{ color: "#690000" }} />
        <div className="mt-2 text-muted small">{label}</div>
      </div>
    </div>
  );
}

export function EmptyState({ icon = "fa-regular fa-folder-open", title, text, action }) {
  return (
    <div className="adm-empty">
      <i className={icon} aria-hidden="true"></i>
      <h3>{title}</h3>
      {text && <p className="mb-3">{text}</p>}
      {action}
    </div>
  );
}

export function ErrorNote({ error, onRetry }) {
  if (!error) return null;
  return (
    <div className="alert alert-danger d-flex align-items-center justify-content-between gap-2" role="alert">
      <span>
        <i className="fa-solid fa-triangle-exclamation me-2"></i>
        {error.message || String(error)}
      </span>
      {onRetry && (
        <button type="button" className="btn btn-sm btn-outline-danger" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}

export function IconButton({ icon, label, onClick, danger, ...rest }) {
  return (
    <button
      type="button"
      className={`adm-icon-btn${danger ? " danger" : ""}`}
      onClick={onClick}
      title={label}
      aria-label={label}
      {...rest}
    >
      <i className={icon} aria-hidden="true"></i>
    </button>
  );
}

export function Badge({ tone, children, icon }) {
  return (
    <span className={`adm-badge${tone ? ` adm-badge--${tone}` : ""}`}>
      {icon && <i className={icon} aria-hidden="true"></i>}
      {children}
    </span>
  );
}

export function SaveButton({ saving, children = "Save", className = "btn btn-primary", ...rest }) {
  return (
    <button type="submit" className={className} disabled={saving} {...rest}>
      {saving && <Spinner animation="border" size="sm" className="me-2" />}
      {children}
    </button>
  );
}

/* ---------- Confirm dialog (promise based) ---------- */

const ConfirmContext = createContext(() => Promise.resolve(false));

export function ConfirmProvider({ children }) {
  const [state, setState] = useState(null);
  const resolver = useRef(null);

  const confirm = useCallback(
    (options) =>
      new Promise((resolve) => {
        resolver.current = resolve;
        setState({ confirmLabel: "Delete", danger: true, ...options });
      }),
    []
  );

  const close = (result) => {
    resolver.current?.(result);
    setState(null);
  };

  return (
    <ConfirmContext.Provider value={confirm}>
      {children}
      <Modal show={Boolean(state)} onHide={() => close(false)} centered>
        <Modal.Header closeButton>
          <Modal.Title>{state?.title ?? "Are you sure?"}</Modal.Title>
        </Modal.Header>
        <Modal.Body>{state?.message}</Modal.Body>
        <Modal.Footer>
          <button type="button" className="btn btn-light" onClick={() => close(false)}>
            Cancel
          </button>
          <button
            type="button"
            className={`btn ${state?.danger ? "btn-danger" : "btn-primary"}`}
            onClick={() => close(true)}
            autoFocus
          >
            {state?.confirmLabel}
          </button>
        </Modal.Footer>
      </Modal>
    </ConfirmContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export const useConfirm = () => useContext(ConfirmContext);
