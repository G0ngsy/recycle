import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import Button from '../components/ui/Button';
import LoadingSpinner from '../components/ui/LoadingSpinner';
import MaterialAnalysis from '../components/ui/MaterialAnalysis';
import { analyzePhotoOnce, photoItemDraft, rememberPhotoItem } from '../services/analysis';
import type { MarkResult, ScanState } from '../types';
import { useSavedRegion } from '../services/useSavedRegion';
import { guideDestination } from '../services/region';
import { useRouteDraft } from '../services/journey';
import BackButton from '../components/ui/BackButton';

export default function ConfirmItem() {
  const navigate = useNavigate();
  const savedRegion = useSavedRegion();
  const location = useLocation();
  const state = useMemo(() => (location.state as ScanState | null) ?? {}, [location.state]);
  const [mark, setMark] = useState<MarkResult | null>(state.markResult ?? null);
  const [itemName, setItemName] = useRouteDraft('confirmed-item', () => state.image ? photoItemDraft(state.image) ?? state.searchText ?? '' : '');
  const [busy, setBusy] = useState(!state.analysisComplete);
  const [error, setError] = useState('');
  const [attempt, setAttempt] = useState(0);
  const heading = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (!state.image) { navigate('/scan', { replace: true }); return; }
    if (state.analysisComplete && attempt === 0) {
      setBusy(false);
      return;
    }
    let active = true;
    setBusy(true);
    setError('');
    analyzePhotoOnce(state.image).then(result => {
      if (!active) return;
      setMark(result);
      setAttempt(0);
      const name = photoItemDraft(state.image!) ?? state.searchText ?? (result.category
        ? `${result.category}${result.material ? ` (${result.material})` : ''}` : '');
      setItemName(name);
      navigate('/confirm', { replace: true, state: { ...state, markResult: result, analysisComplete: true, searchText: name } });
    }).catch(error => {
      if (active) setError(error instanceof Error ? error.message : '사진을 분석하지 못했습니다.');
    }).finally(() => { if (active) setBusy(false); });
    return () => { active = false; };
  }, [state, navigate, attempt, setItemName]);

  useEffect(() => { if (!busy) heading.current?.focus({ preventScroll: true }); }, [busy]);
  const next = useCallback(() => {
    const name = itemName.trim();
    if (!name || busy) return;
    if (state.image) rememberPhotoItem(state.image, name);
    const destination = guideDestination({ ...state, searchText: name, markResult: mark, inputKind: 'image', itemConfirmed: true, analysisComplete: true }, savedRegion);
    navigate(destination.pathname, { state: destination.state });
  }, [itemName, busy, state, mark, navigate, savedRegion]);

  if (busy) return <div className="space-y-4">
    <BackButton label="사진 다시 선택" fallback="/scan" />
    <LoadingSpinner message="사진과 마크를 분석하고 있어요" subMessage="분석 후 배출할 품목을 확인해주세요." />
    <div className="eco-analysis-progress" role="progressbar" aria-label="사진 분석 진행 중" aria-valuetext="분석 중입니다. 완료까지 걸리는 시간은 사진에 따라 달라집니다." />
    <Button variant="secondary" fullWidth onClick={() => { setBusy(false); navigate('/confirm', { replace: true, state: { ...state, analysisComplete: true } }); }}>기다리지 않고 품목 직접 입력</Button>
  </div>;
  return <div className="flex flex-col gap-5">
    <BackButton label="사진 다시 선택" fallback="/scan" />
    <h1 ref={heading} tabIndex={-1} className="text-2xl font-bold text-slate-800 focus:outline-none">배출할 품목을 확인해주세요</h1>
    <p className="leading-7 text-slate-600">재질 후보를 참고해 품목명을 입력해주세요. 오염이나 코팅 여부는 직접 확인해야 합니다.</p>
    {state.image && <img src={state.image} alt="분석한 물체" className="max-h-48 w-full rounded-xl object-contain" />}
    {error && <div role="alert" className="rounded-xl bg-red-50 p-4 text-red-700">
      <p>{error}</p><p className="mt-2">품목명을 직접 입력해서 계속 진행할 수 있습니다.</p>
      <Button variant="secondary" className="mt-3" onClick={() => setAttempt(value => value + 1)}>분석 다시 시도</Button>
    </div>}
    <p className="rounded-xl bg-emerald-50 p-3 text-emerald-900">재질 후보: {mark?.materialPrediction?.candidates[0]?.label || '확인 필요'} · 실험 기능</p>
    {(mark?.materialConflict || mark?.materialPrediction?.needsConfirmation) && <p role="status" className="text-sm text-amber-800">사진과 마크만으로 확정할 수 없어요. 실제 물체를 보고 품목명을 확인해주세요.</p>}
    <form className="flex flex-col gap-4" onSubmit={event => { event.preventDefault(); next(); }}>
      <label className="flex flex-col gap-2 font-medium text-slate-700">품목명
        <input maxLength={100} value={itemName} onChange={event => { setItemName(event.target.value); if (state.image) rememberPhotoItem(state.image, event.target.value); }} placeholder="예: 페트병, 종이컵" className="rounded-xl border border-slate-300 px-4 py-3 focus:border-emerald-500" />
      </label>
      <Button type="submit" fullWidth disabled={!itemName.trim()}>{savedRegion ? '배출 안내 보기' : '지역 선택하기'}</Button>
    </form>
    <details className="rounded-xl border border-slate-200 bg-white p-4"><summary className="min-h-11 cursor-pointer font-medium">마크·OCR·모델 점수 상세 보기</summary><MaterialAnalysis mark={mark} /></details>
  </div>;
}
