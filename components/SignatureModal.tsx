import React, { useRef, useState, useEffect } from 'react';

interface SignatureModalProps {
  onClose: () => void;
  onSave: (signature: string, signerName: string) => void;
  clientName: string;
}

const SignatureModal: React.FC<SignatureModalProps> = ({ onClose, onSave, clientName }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [signerName, setSignerName] = useState(clientName);
  const [isDrawing, setIsDrawing] = useState(false);
  const [isEmpty, setIsEmpty] = useState(true);

  const getContext = () => canvasRef.current?.getContext('2d');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (canvas) {
        // Set canvas size for high-DPI displays
        const ratio = Math.max(window.devicePixelRatio || 1, 1);
        canvas.width = canvas.offsetWidth * ratio;
        canvas.height = canvas.offsetHeight * ratio;
        const ctx = getContext();
        if (ctx) {
            ctx.scale(ratio, ratio);
            ctx.strokeStyle = document.documentElement.classList.contains('dark') ? 'white' : 'black';
            ctx.lineWidth = 2;
            ctx.lineCap = 'round';
            ctx.lineJoin = 'round';
        }
    }
  }, []);

  const getCoords = (e: MouseEvent | TouchEvent): {x: number, y: number} => {
    const canvas = canvasRef.current;
    if (!canvas) return { x: 0, y: 0 };
    const rect = canvas.getBoundingClientRect();
    if (e instanceof MouseEvent) {
        return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }
    // TouchEvent
    return { x: e.touches[0].clientX - rect.left, y: e.touches[0].clientY - rect.top };
  }

  const startDrawing = (e: React.MouseEvent | React.TouchEvent) => {
    const ctx = getContext();
    if (!ctx) return;
    const { x, y } = getCoords(e.nativeEvent);
    ctx.beginPath();
    ctx.moveTo(x, y);
    setIsDrawing(true);
    setIsEmpty(false);
  };

  const draw = (e: React.MouseEvent | React.TouchEvent) => {
    if (!isDrawing) return;
    const ctx = getContext();
    if (!ctx) return;
    const { x, y } = getCoords(e.nativeEvent);
    ctx.lineTo(x, y);
    ctx.stroke();
  };

  const stopDrawing = () => {
    const ctx = getContext();
    if (!ctx) return;
    ctx.closePath();
    setIsDrawing(false);
  };

  const clear = () => {
    const canvas = canvasRef.current;
    const ctx = getContext();
    if (canvas && ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      setIsEmpty(true);
    }
  };

  const save = () => {
    if (isEmpty) {
      alert("Por favor, forneça uma assinatura.");
      return;
    }
    if (!signerName.trim()) {
        alert("Por favor, informe o nome do cliente.");
        return;
    }
    const dataUrl = canvasRef.current?.toDataURL('image/png') || '';
    onSave(dataUrl, signerName);
  };

  return (
    <div 
        className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4"
        aria-modal="true"
        role="dialog"
    >
      <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg transform transition-all">
        <div className="p-4 flex justify-between items-center border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Assinatura do Cliente</h2>
            <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
        </div>
        <div className="p-6 space-y-4">
          <p className="text-sm text-gray-600 dark:text-gray-400">
              Por favor, peça ao cliente para assinar no campo abaixo para confirmar a conclusão dos serviços.
          </p>
          <div className="bg-white dark:bg-gray-700/50 border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-md">
            <canvas 
                ref={canvasRef}
                className="w-full h-48 rounded-md cursor-crosshair"
                onMouseDown={startDrawing}
                onMouseMove={draw}
                onMouseUp={stopDrawing}
                onMouseLeave={stopDrawing}
                onTouchStart={startDrawing}
                onTouchMove={draw}
                onTouchEnd={stopDrawing}
            />
          </div>
          <div className="text-center pt-4">
                <input
                    type="text"
                    value={signerName}
                    onChange={(e) => setSignerName(e.target.value)}
                    className="w-full max-w-xs p-2 border-b-2 border-gray-300 dark:border-gray-500 bg-transparent text-center text-gray-800 dark:text-white focus:outline-none focus:border-agro-text"
                />
                 <label className="block text-xs text-gray-500 dark:text-gray-400 mt-1">Nome do Cliente</label>
            </div>
        </div>
        <div className="flex justify-between items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 rounded-b-lg">
          <button 
            type="button" 
            onClick={clear}
            className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600"
          >
            Limpar
          </button>
          <div className="flex items-center gap-4">
              <button 
                type="button" 
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-amber-600 hover:underline dark:text-amber-500"
              >
                Assinar Depois
              </button>
              <button 
                type="button"
                onClick={save}
                className="px-4 py-2 text-sm font-medium text-white bg-agro-text border border-transparent rounded-md shadow-sm hover:bg-agro-text-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-agro-text"
              >
                Salvar Assinatura e Concluir O.S.
              </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignatureModal;