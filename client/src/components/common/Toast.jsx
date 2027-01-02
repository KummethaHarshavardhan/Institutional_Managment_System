import { CheckCircle2, XCircle, Info, AlertTriangle, X } from 'lucide-react';
import useToast from '../../hooks/useToast';

const ICONS = { success: CheckCircle2, error: XCircle, info: Info, warning: AlertTriangle };

export default function ToastContainer() {
  const { toasts, dismiss } = useToast();
  return (
    <div className="toast-stack" aria-live="polite">
      {toasts.map((toast) => {
        const Icon = ICONS[toast.type] || Info;
        return (
          <div key={toast.id} className={`toast toast-${toast.type} slide-in`}>
            <Icon size={18} aria-hidden="true" />
            <span>{toast.message}</span>
            <button type="button" className="icon-btn small" onClick={() => dismiss(toast.id)} aria-label="Dismiss">
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
