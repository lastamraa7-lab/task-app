interface Props {
  open: boolean;
  title: string;
  message: string;
  confirmText?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open, title, message, confirmText = "Устгах", busy = false, onConfirm, onCancel,
}: Props) {
  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4"
      role="dialog"
      aria-modal="true"
      onClick={onCancel}
    >
      <div className="card w-full max-w-sm" onClick={(e) => e.stopPropagation()}>
        <h2 className="mb-2 text-lg font-semibold">{title}</h2>
        <p className="mb-5 text-sm text-gray-600">{message}</p>
        <div className="flex justify-end gap-2">
          <button className="btn-outline" onClick={onCancel} disabled={busy}>
            Болих
          </button>
          <button className="btn-danger" onClick={onConfirm} disabled={busy}>
            {busy ? "..." : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}
