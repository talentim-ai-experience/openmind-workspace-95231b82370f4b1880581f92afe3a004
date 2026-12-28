// @vitest-environment jsdom

import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RichTextContent } from './rich-text-content';

describe('RichTextContent', () => {
  it.each(['---', '----', '------   ', '  ---  '])(
    'renders divider %s between adjacent paragraphs',
    (divider) => {
      const { container } = render(
        <RichTextContent content={`Before\n${divider}\nAfter`} />,
      );
      const blocks = container.firstElementChild?.children;
      expect(Array.from(blocks ?? [], (block) => block.tagName)).toEqual([
        'P',
        'HR',
        'P',
      ]);
      expect(container.textContent).toBe('BeforeAfter');
    },
  );

  it.each(['-', '--', '--- text'])(
    'keeps non-divider line %s as text',
    (line) => {
      const { container } = render(<RichTextContent content={line} />);
      expect(container.querySelector('hr')).toBeNull();
      expect(container.querySelector('p')?.textContent).toBe(line);
    },
  );

  it('preserves existing list and inline formatting for other divider-like syntax', () => {
    const { container } = render(<RichTextContent content={'- - -\n\n***'} />);
    expect(container.querySelector('hr')).toBeNull();
    expect(container.querySelector('li')?.textContent).toBe('- -');
    expect(container.querySelector('p')?.textContent).toBe('*');
  });

  it('keeps divider syntax inside fenced code and renders consecutive dividers', () => {
    const { container } = render(
      <RichTextContent content={'```\n---\n```\n---\n----'} />,
    );
    expect(container.querySelector('pre code')?.textContent).toBe('---');
    expect(container.querySelectorAll('hr')).toHaveLength(2);
  });

  it('renders inline code without backtick delimiters', () => {
    const { container } = render(
      <RichTextContent content={'Run `npm test` to check changes.'} />,
    );

    const paragraph = container.querySelector('p');
    expect(paragraph?.textContent).toBe('Run npm test to check changes.');
    const code = paragraph?.querySelectorAll('code');
    expect(code).toHaveLength(1);
    expect(code?.[0].textContent).toBe('npm test');
  });

  it('renders multiple inline code spans as separate elements', () => {
    const { container } = render(
      <RichTextContent content={'Use `firstName` and `lastName` together.'} />,
    );

    const paragraph = container.querySelector('p');
    expect(paragraph?.textContent).toBe('Use firstName and lastName together.');
    const code = paragraph?.querySelectorAll('code');
    expect(code).toHaveLength(2);
    expect(Array.from(code ?? [], (element) => element.textContent)).toEqual([
      'firstName',
      'lastName',
    ]);
  });

  it('renders saved Markdown as formatted read-only content', () => {
    render(
      <RichTextContent content={'## Idea outline\n\nUse **TypeScript**.'} />,
    );

    expect(
      screen.getByRole('heading', { level: 2, name: 'Idea outline' }),
    ).toBeTruthy();
    expect(screen.getByText('TypeScript').tagName).toBe('STRONG');
    expect(screen.queryByText(/##|\*\*/)).toBeNull();
    expect(document.querySelector('[contenteditable]')).toBeNull();
  });

  it('renders safely when content is absent', () => {
    const { container } = render(<RichTextContent content={undefined} />);

    expect(container.textContent).toBe('');
  });

  it('scopes authored Hebrew content and uses logical list indentation', () => {
    const { container } = render(
      <RichTextContent content={'- פריט'} dir="rtl" lang="he" />,
    );

    const content = container.firstElementChild;
    expect(content?.getAttribute('dir')).toBe('rtl');
    expect(content?.getAttribute('lang')).toBe('he');
    expect(content?.className).toContain('[&_ul]:ps-6');
    expect(container.querySelector('li')?.className).toContain('ps-1');
  });

  it('supports automatic text direction for independently authored content', () => {
    const { container } = render(
      <RichTextContent content="English explanation" dir="auto" />,
    );

    expect(container.firstElementChild?.getAttribute('dir')).toBe('auto');
  });

  it('does not render an accidentally bolded full description as bold', () => {
    render(
      <RichTextContent content="**This is a detailed explanation that should remain easy to read for everyone and should not inherit document-wide bold formatting from an AI response.**" />,
    );

    expect(screen.getByText(/detailed explanation/).tagName).toBe('P');
    expect(document.querySelector('strong')).toBeNull();
  });
});
