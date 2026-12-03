import { useRouteDraft } from '../services/journey';
import { Navigate, useNavigate } from 'react-router-dom';
import { ArrowRight, BadgeCheck, Camera, ChevronRight, Leaf, Lightbulb, MapPin, Search, ShieldCheck, Sparkles, Users } from 'lucide-react';
import ImageScan from './ImageScan';
import { useSavedRegion } from '../services/useSavedRegion';
import { knownText, regionLabel } from '../services/display';
import { guideDestination } from '../services/region';

const friends = [
  { name: '페트병', item: '페트병', src: '/mascots/pet.png', pose: '/mascots/pet-pose.png', motion: 'hop' },
  { name: '캔류', item: '캔', src: '/mascots/can.png', pose: '/mascots/can-pose.png', motion: 'rock' },
  { name: '종이', item: '신문지', src: '/mascots/paper.png', pose: '/mascots/paper-pose.png', motion: 'step' },
  { name: '유리병', item: '유리병', src: '/mascots/glass.png', pose: '/mascots/glass-pose.png', motion: 'float' },
  { name: '비닐류', item: '비닐봉투', src: '/mascots/vinyl.png', pose: '/mascots/vinyl-pose.png', motion: 'wiggle' },
];
const suggestions = ['페트병', '종이컵', '유리병', '스티로폼'];

export default function Home() {
  const navigate = useNavigate();
  const saved = useSavedRegion();
  const [query, setQuery] = useRouteDraft('home-query', '');
  if (!saved) return <Navigate to="/region" replace state={{ regionMode: 'setup' }} />;
  const { selection, record } = saved;
  const label = regionLabel(selection.sido, selection.sigungu).replaceAll('+', ' · ');
  const area = knownText(record.관리구역대상지역명) || knownText(record.관리구역명);
  const search = (name: string) => {
    if (!name.trim()) return;
    const next = guideDestination({ searchText: name.trim(), inputKind: 'text', itemConfirmed: true }, saved);
    navigate(next.pathname, { state: next.state });
  };
  return <div className="eco-home">
    <aside className="eco-source-banner">
      <span className="eco-icon"><BadgeCheck size={20} /></span>
      <p>환경부 분리배출 가이드라인 <strong>2018년 자료</strong>와 지역별 배출 정보 참고</p>
      <span className="eco-experiment"><span />사진 재질 분석 · 실험 기능</span>
    </aside>
    <div className="eco-home-grid">
      <section className="eco-region-card" aria-label="저장된 배출 지역">
        <div className="eco-card-top"><span className="eco-region-title"><MapPin size={19} /><span className="eco-desktop-only">내 배출 지역</span><span className="eco-mobile-only">{label}</span></span>
          <button className="eco-change" onClick={() => navigate('/region', { state: { regionMode: 'edit' } })} aria-label="지역 변경">변경 <span aria-hidden="true">☷</span></button>
        </div>
        <h2 className="eco-desktop-only">{label}</h2>
        <p className="eco-desktop-only">선택한 배출장소 기준으로 안내해요</p>
        <p className="eco-region-detail eco-desktop-only"><MapPin size={16} /><span>{[area, knownText(record.배출장소)].filter(Boolean).join(' · ').replaceAll('+', ' · ') || '선택한 관리구역 기준'}</span></p>
      </section>
      <section className="eco-intro">
        <span className="eco-eyebrow"><Leaf size={14} />친환경 스마트 분리배출 도우미</span>
        <h1>어떻게 버릴지<br className="eco-desktop-only" /><span className="eco-mobile-only"> </span>궁금한가요?</h1>
        <p><span className="eco-mobile-only">사진 촬영이나 검색으로 올바른 분리배출 팁을 확인하세요.</span><span className="eco-desktop-only">사진이나 품목명으로 배출 방법을 확인하세요.<br />재질 후보를 살펴보고, 내 지역에 맞게 배출해요.</span></p>
      </section>
      <section className="eco-photo-card eco-card" aria-label="사진으로 확인">
        <div className="eco-card-top"><div className="eco-photo-heading"><span className="eco-icon eco-mobile-only"><Camera size={18} /></span><div><h2>사진으로 확인 <span className="eco-recommend eco-desktop-only">추천</span></h2><p className="eco-photo-subtitle">물체 하나를 촬영하거나 사진을 올려주세요.</p></div></div><span className="eco-analysis-badge"><Sparkles size={13} />실험 기능</span></div>
        <p className="eco-mobile-only eco-photo-mobile-note">사진 재질 분석 · 실험 기능</p>
        <ImageScan embedded />
      </section>
      <section className="eco-search-card eco-card" aria-label="품목명으로 검색">
        <h2 className="eco-desktop-only">품목명으로 검색</h2>
        <p className="eco-desktop-only">배출 방법이 헷갈리는 품목을 직접 찾아보세요.</p>
        <form className="eco-search-field" onSubmit={event => { event.preventDefault(); search(query); }}>
          <Search size={19} aria-hidden="true" />
          <input type="search" aria-label="쓰레기 품목 검색" placeholder="쓰레기 품목 검색 (예: 종이컵, 배달용기)" value={query} maxLength={100} onChange={event => setQuery(event.target.value)} />
          <button type="submit" disabled={!query.trim()} aria-label="입력한 품목 검색"><Search className="eco-mobile-only" size={18} /><span className="eco-desktop-only">검색</span></button>
        </form>
        <div className="eco-suggestions"><span>추천:</span>{suggestions.map(item => <button key={item} onClick={() => search(item)}>{item}</button>)}</div>
      </section>
      <section className="eco-friends-card eco-card" aria-label="분리배출 5형제 가이드">
        <div className="eco-card-top"><h2><Users size={17} />분리배출 5형제 가이드</h2><button className="eco-text-link" onClick={() => navigate('/search')}>다른 품목 찾기 <ChevronRight size={15} /></button></div>
        <p className="eco-friends-description eco-desktop-only">페트병 · 캔 · 종이 · 유리 · 비닐, 품목별 배출 방법을 찾아보세요</p>
        <div className="eco-category-links">{friends.map(friend => <button key={friend.name} onClick={() => search(friend.item)}>
          <img src={friend.src} alt="" aria-hidden="true" /><span>{friend.name}</span>
        </button>)}</div>
      </section>
      <aside className="eco-tip"><span className="eco-icon"><Lightbulb size={20} /></span><p><strong className="eco-desktop-only">오늘의 분리배출 팁</strong><span>비우고, 헹구고, 분리하고, 섞지 않는 올바른 배출 4원칙!</span></p></aside>
    </div>
    <section className="eco-feature-strip" aria-label="이용 안내">
      <div><span className="eco-icon"><Camera size={22} /></span><p><strong>사진 재질 분석</strong><span>물체 하나의 재질 후보를 확인해요 · 실험 기능</span></p></div>
      <div><span className="eco-icon"><MapPin size={22} /></span><p><strong>내 지역 배출 정보</strong><span>선택한 배출장소의 요일·시간·방법을 확인해요</span></p></div>
      <div><span className="eco-icon"><ShieldCheck size={22} /></span><p><strong>근거와 기준일 확인</strong><span>2018년 가이드라인과 지역 데이터 기준일 표시</span></p></div>
    </section>
    <footer className="eco-footer"><span><Leaf size={17} />분리수거 AI</span><p>일상의 올바른 배출 습관을 위한 인공지능 보조 도구</p><button onClick={() => navigate('/search')}>품목 찾아보기 <ArrowRight size={15} /></button></footer>
  </div>;
}
