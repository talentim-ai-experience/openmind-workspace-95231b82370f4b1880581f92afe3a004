// @vitest-environment jsdom
import {
  act,
  cleanup,
  fireEvent,
  render,
  screen,
} from '@testing-library/react';
import { CopyMessageButton } from './copy-message-button';

afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});

describe('CopyMessageButton', () => {
  it('copies the exact message and confirms success for at least two seconds', async () => {
    vi.useFakeTimers();
    const writeText = vi.fn().mockResolvedValue(undefined);
    vi.stubGlobal('navigator', { clipboard: { writeText } });
    render(<CopyMessageButton text={'A **useful** answer\nSecond line'} />);
    const button = screen.getByRole('button', { name: 'Copy response' });
    expect(button).toBeInstanceOf(HTMLButtonElement);
    await act(async () => fireEvent.click(button));
    expect(writeText).toHaveBeenCalledExactlyOnceWith(
      'A **useful** answer\nSecond line',
    );
    expect(screen.getByRole('button', { name: 'Copied' })).toBeTruthy();
    expect(screen.getByRole('status').textContent).toBe('Copied');
    act(() => vi.advanceTimersByTime(2000));
    expect(screen.getByRole('button', { name: 'Copied' })).toBeTruthy();
    act(() => vi.advanceTimersByTime(500));
    expect(screen.getByRole('button', { name: 'Copy response' })).toBeTruthy();
  });

  it.each(['rejected', 'unavailable'])(
    'reports a %s clipboard',
    async (condition) => {
      const clipboard =
        condition === 'rejected'
          ? { writeText: vi.fn().mockRejectedValue(new Error()) }
          : undefined;
      vi.stubGlobal('navigator', { clipboard });
      render(<CopyMessageButton text="Response" />);
      await act(async () =>
        fireEvent.click(screen.getByRole('button', { name: 'Copy response' })),
      );
      expect(screen.getByRole('status').textContent).toBe(
        'Could not copy message. Please try again.',
      );
      expect(screen.queryByRole('button', { name: 'Copied' })).toBeNull();
    },
  );
});
