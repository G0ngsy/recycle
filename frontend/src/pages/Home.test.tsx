import { renderToStaticMarkup } from 'react-dom/server';
import { MemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import Home from './Home';

vi.mock('../services/useSavedRegion', () => ({ useSavedRegion: () => ({
  selection: { sido: '경기도', sigungu: '가평군', managementId: 'test' },
  record: { 관리번호: 'test', 관리구역명: '2권역', 관리구역대상지역명: '설악면+청평면', 배출장소유형: '기타', 배출장소: '지정 수거함' },
}) }));

describe('Stitch home connected to existing capabilities', () => {
  it('renders the saved region and five item buttons without the large character banner', () => {
    const html = renderToStaticMarkup(<MemoryRouter><Home /></MemoryRouter>);
    expect(html).toContain('경기도 · 가평군');
    expect(html).toContain('설악면 · 청평면');
    expect(html).toContain('지역 변경');
    for (const name of ['pet', 'can', 'paper', 'glass', 'vinyl']) {
      expect(html).toContain(`/mascots/${name}.png`);
    }
    expect(html).not.toContain('home-mascots');
    expect(html).not.toContain('googleusercontent');
  });
  it('offers photo and search actions without invented performance or pending progress', () => {
    const html = renderToStaticMarkup(<MemoryRouter><Home /></MemoryRouter>);
    expect(html).toContain('쓰레기 품목 검색');
    expect(html).toContain('사진 찍기');
    expect(html).toContain('앨범에서 선택');
    expect(html).toContain('사진 재질 분석 · 실험 기능');
    expect(html).toContain('2018년 자료');
    expect(html).toContain('JPG, PNG');
    for (const phrase of ['98.4%', '2024년 개정', '3초', '420kg', 'HEIC', '실시간', '광학', 'progressbar']) expect(html).not.toContain(phrase);
  });
});
