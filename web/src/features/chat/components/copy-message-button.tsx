import { Check, Copy } from 'lucide-react';
import { Button } from '../../../components/system';
import { CHAT_COPY as COPY } from '../constants/copy';
import { useCopyMessage } from '../hooks/use-copy-message';

const STATUS_MESSAGES = {
  idle: '',
  copied: COPY.messageCopied,
  error: COPY.copyFailed,
} as const;

export function CopyMessageButton({ text }: { text: string }) {
  const { status, copy } = useCopyMessage(text);
  const copied = status === 'copied';

  return (
    <>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        className="message-copy-button"
        aria-label={copied ? COPY.messageCopied : COPY.copyMessage}
        onClick={() => void copy()}
      >
        {copied ? (
          <Check size={16} aria-hidden="true" />
        ) : (
          <Copy size={16} aria-hidden="true" />
        )}
        {copied ? (
          <span aria-hidden="true">{COPY.messageCopied}</span>
        ) : (
          <span className="message-copy-hint" aria-hidden="true">
            {COPY.copyMessage}
          </span>
        )}
      </Button>
      <span
        role="status"
        className={status === 'error' ? 'message-copy-error' : 'sr-only'}
      >
        {STATUS_MESSAGES[status]}
      </span>
    </>
  );
}
