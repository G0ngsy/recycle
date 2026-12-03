import type { WasteInfoSimple } from '../../types';
import { disposalTime, knownText } from '../../services/display';

const PAGE_LOADED_AT = Date.now();

export default function DisposalSummary({ info }: { info?: WasteInfoSimple }) {
  const recordedAt = info?.데이터기준일자 ? Date.parse(`${info.데이터기준일자}T00:00:00`) : NaN;
  const stale = info?.오래된정보 || (Number.isFinite(recordedAt) && PAGE_LOADED_AT - recordedAt > 365 * 86400000);
  return <section className="disposal-summary" aria-label="배출 핵심 정보">
    <h2>어디에 · 언제 · 어떻게</h2>
    <dl>
      <dt>장소</dt><dd>{knownText(info?.배출장소).replaceAll('+', ' · ') || '확인 필요'}</dd>
      <dt>요일·시간</dt><dd>{knownText(info?.배출요일).replaceAll('+', ' · ') || '요일 확인 필요'}<br />{disposalTime(info?.배출시작시각, info?.배출종료시각)}</dd>
      <dt>방법</dt><dd>{knownText(info?.재활용품배출방법) || '지역 배출 방법 확인 필요'}</dd>
    </dl>
    <p>지역 공공데이터 · 기준일 {info?.데이터기준일자 || '확인 필요'}</p>
    {stale && <p className="font-semibold">오래된 정보입니다. 배출 전 지자체의 최신 안내를 확인해주세요.</p>}
    {info?.legacyRules && <p>과거 기록의 지역 정보입니다. 아래 상세 정보를 확인하거나 배출장소를 다시 선택해주세요.</p>}
    <p>품목별 처리와 오염 상태도 함께 확인해주세요.</p>
  </section>;
}
