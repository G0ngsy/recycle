import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

export default function BackButton({ label = '이전 단계', fallback = '/' }: { label?: string; fallback?: string }) {
  const navigate = useNavigate();
  return <button type="button" className="back-button" onClick={() => window.history.state?.idx > 0 ? navigate(-1) : navigate(fallback)}><ArrowLeft size={18} />{label}</button>;
}
