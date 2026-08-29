interface NoticeModalProps {
  title: string;
  children: React.ReactNode;
  onCancel: () => void;
  onAgree: () => void;
  agreed: boolean;
  onAgreementChange: (agreed: boolean) => void;
}

export default function NoticeModal({
  title,
  children,
  onCancel,
  onAgree,
  agreed,
  onAgreementChange,
}: NoticeModalProps) {
  return (
    <div className="notice-modal-backdrop">
      <div className="notice-modal" role="dialog" aria-modal="true">
        <h2>{title}</h2>

        <div className="notice-modal-content">
          {children}
        </div>

        <label className="notice-modal-checkbox">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(event) =>
              onAgreementChange(event.target.checked)
            }
          />
          <span>I understand</span>
        </label>

        <div className="notice-modal-actions">
          <button
            type="button"
            className="notice-modal-cancel"
            onClick={onCancel}
          >
            Cancel
          </button>

          <button
            type="button"
            className="notice-modal-agree"
            onClick={onAgree}
            disabled={!agreed}
          >
            Agree
          </button>
        </div>
      </div>
    </div>
  );
}