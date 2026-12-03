import { NavLink, useLocation } from 'react-router-dom';
import { Camera, History, Home, Recycle } from 'lucide-react';

export default function Header() {
  const { pathname } = useLocation();
  return <>
    <header className="eco-header">
      <div className="eco-header-inner">
        <NavLink to="/" className="eco-brand" aria-label="분리수거 AI 홈으로"><span className="eco-brand-symbol"><Recycle size={24} /></span><span><strong>분리수거 AI</strong><small>스마트 에코 라이프스타일 가이드</small></span></NavLink>
        <nav className="eco-desktop-nav" aria-label="주요 메뉴"><NavLink to="/" end>홈</NavLink><NavLink to="/scan">사진으로 확인</NavLink><NavLink to="/search">품목명으로 검색</NavLink></nav>
        <NavLink to="/gallery" className="eco-history"><History size={18} />내 기록</NavLink>
        <img className="eco-brand-faces" src="/brand-faces-transparent.png" alt="분리배출 캐릭터 심벌" />
      </div>
    </header>
    <nav className="eco-bottom-nav" aria-label="모바일 주요 메뉴">
      <NavLink to="/" end><Home size={21} /><span>홈</span></NavLink>
      <NavLink to="/scan" aria-current={pathname === '/confirm' ? 'step' : undefined} className={pathname === '/confirm' ? 'active' : undefined}><span className="eco-nav-camera"><Camera size={23} /></span><span>사진으로 확인</span></NavLink>
      <NavLink to="/gallery"><History size={21} /><span>내 기록</span></NavLink>
    </nav>
  </>;
}
