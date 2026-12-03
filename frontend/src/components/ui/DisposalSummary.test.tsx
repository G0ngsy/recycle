import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import DisposalSummary from './DisposalSummary';

describe('disposal summary', () => {
  it('asks for confirmation rather than inventing missing schedules and places', () => {
    const html = renderToStaticMarkup(<DisposalSummary />);
    expect(html).toContain('확인 필요');
    expect(html).toContain('요일 확인 필요');
    expect(html).not.toContain('집앞');
  });
});
