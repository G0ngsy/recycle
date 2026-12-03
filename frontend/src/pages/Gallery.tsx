import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Trash2, CheckCircle, XCircle, CircleHelp, ImageIcon } from 'lucide-react';
import PageHeader from '../components/ui/PageHeader';
import Button from '../components/ui/Button';
import { loadHistory, deleteHistory, restoreHistory } from '../services/storage';
import BackButton from '../components/ui/BackButton';
import { HistoryItem } from '../types';
import { regionLabel, savedDate } from '../services/display';

export default function Gallery() {
  const navigate = useNavigate();
  const [history, setHistory] = useState<HistoryItem[]>(loadHistory);
  const [deleted, setDeleted] = useState<HistoryItem | null>(null);
  const [error, setError] = useState('');

  const handleDelete = (id: string) => {
    const item = history.find(entry => entry.id === id);
    if (item && deleteHistory(id)) { setDeleted(item); setHistory(loadHistory()); setError(''); }
    else setError('기록을 삭제하지 못했어요. 다시 시도해주세요.');
  };
  const undo = () => {
    if (deleted && restoreHistory(deleted)) { setHistory(loadHistory()); setDeleted(null); setError(''); }
    else setError('삭제를 취소하지 못했어요. 저장 공간을 확인한 뒤 다시 시도해주세요.');
  };
  const feedback = <>{deleted && <div role="status" className="undo-notice"><span>{deleted.itemName} 기록을 삭제했어요.</span><button type="button" onClick={undo}>삭제 취소</button></div>}{error && <p role="alert" className="text-red-700">{error}</p>}</>;

  return (
    <div className="flex flex-col gap-4">
      <BackButton /><PageHeader title="내 기록" />{feedback}
      {history.length === 0 && <div className="flex flex-col items-center justify-center gap-3 min-h-64 text-slate-600">
        <ImageIcon size={48} className="text-slate-400" />
        <p className="font-medium">저장된 기록이 없어요</p>
        <Button variant="secondary" onClick={() => navigate('/')}>분리수거 확인하러 가기</Button>
      </div>}
      <div className="flex flex-col gap-3">
        {history.map(item => (
          <div key={item.id} className="bg-white rounded-2xl border border-slate-200 p-4 flex items-center gap-3">
            <button type="button" className="flex items-center gap-3 flex-1 min-w-0 text-left rounded-xl active:bg-slate-50"
              aria-label={`${item.itemName} 기록 열기`}
              onClick={() => navigate('/result', { state: {
                image: item.image,
                inputKind: item.inputKind,
                searchText: item.searchText || item.itemName,
                region: item.regionSelection ?? {
                  sido: item.region.split(' ')[0],
                  sigungu: item.region.split(' ')[1] || '',
                  managementId: item.result.wasteInfo?.관리번호 || '',
                },
                cachedResult: item.result,
                savedAt: item.timestamp,
              }})}
            >
            {item.image ? (
              <img src={item.image} alt={item.itemName} className="w-16 h-16 rounded-xl object-cover shrink-0 bg-slate-100" />
            ) : (
              <div className="w-16 h-16 rounded-xl bg-slate-100 flex items-center justify-center shrink-0">
                <ImageIcon size={24} className="text-slate-400" />
              </div>
            )}
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-slate-800 break-words">{item.itemName}</p>
              <p className="text-sm text-slate-600 mt-0.5 break-words">{item.regionSelection ? regionLabel(item.regionSelection.sido, item.regionSelection.sigungu) : item.region.replace(/\s+없음$/, '')}</p>
              <p className="text-xs text-slate-600 mt-1">{savedDate(item.timestamp)}</p>
              <div className="flex items-center gap-1 mt-1">
                {item.result.guideStatus === 'unavailable'
                  ? <><CircleHelp size={14} className="text-amber-500" /><span className="text-xs text-amber-700">확인 필요</span></>
                  : item.result.isRecyclable
                  ? <><CheckCircle size={14} className="text-emerald-700" /><span className="text-xs text-emerald-800">AI 안내: 재활용 가능</span></>
                  : <><XCircle size={14} className="text-red-600" /><span className="text-xs text-red-700">AI 안내: 재활용 불가</span></>
                }
              </div>
            </div>
            </button>
            <Button
              variant="danger"
              className="!p-2 !rounded-lg"
              aria-label={`${item.itemName} 기록 삭제`}
              onClick={() => handleDelete(item.id)}
            >
              <Trash2 size={18} />
            </Button>
          </div>
        ))}
      </div>
    </div>
  );
}
