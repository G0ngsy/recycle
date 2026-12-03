import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import ConfirmItem from './ConfirmItem';

vi.mock('../services/useSavedRegion', () => ({ useSavedRegion: () => null }));

describe('photo confirmation hierarchy', () => {
  it('puts the candidate and editable item before collapsed OCR details', () => {
    const state = { image: 'data:image/jpeg;base64,test', analysisComplete: true, searchText: '종이컵',
      markResult: { category: null, material: null, texts: [], materialPrediction: {
        status: 'ready', candidates: [{ className: 'paper', label: '종이', score: 0.8 }], needsConfirmation: true,
      } },
    };
    const html = renderToStaticMarkup(<MemoryRouter initialEntries={[{ pathname: '/confirm', state }]}><ConfirmItem /></MemoryRouter>);
    expect(html.indexOf('재질 후보:')).toBeLessThan(html.indexOf('<form'));
    expect(html.indexOf('<form')).toBeLessThan(html.indexOf('마크·OCR·모델 점수 상세 보기'));
    expect(html).toContain('value="종이컵"');
    expect(html).toContain('지역 선택하기');
    expect(html).not.toContain('<details open');
    expect(html).not.toContain('progressbar');
  });
});
