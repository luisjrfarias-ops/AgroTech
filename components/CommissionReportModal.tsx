import React, { useState, useMemo } from 'react';
import { EletricistaType, ServiceOrderType } from '../types';
import { XMarkIcon, DocumentChartBarIcon, PrintIcon, CurrencyDollarIcon, WrenchScrewdriverIcon, CubeIcon } from './Icons';

const formatCurrency = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

interface CommissionDetail {
    osNumber: number;
    date: string;
    itemDescription: string;
    itemType: 'Serviço' | 'Peça' | 'Deslocamento';
    baseValue: number;
    commissionRate: number;
    commissionValue: number;
}

interface ReportData {
    electricianName: string;
    period: string;
    totalServices: number;
    totalParts: number;
    totalTravel: number;
    grandTotal: number;
    details: CommissionDetail[];
}

interface CommissionReportModalProps {
    onClose: () => void;
    electricians: EletricistaType[];
    serviceOrders: ServiceOrderType[];
}

const ReportSummaryCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-gray-50 dark:bg-gray-700/50 p-4 rounded-lg flex items-center space-x-4 border border-gray-200 dark:border-gray-600">
        <div className="p-2 bg-gray-200 dark:bg-gray-600 rounded-full">{icon}</div>
        <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-xl font-bold text-gray-800 dark:text-white">{value}</p>
        </div>
    </div>
);

const CommissionReportModal: React.FC<CommissionReportModalProps> = ({ onClose, electricians, serviceOrders }) => {
    const [selectedElectricianId, setSelectedElectricianId] = useState<number | ''>('');
    const [selectedMonth, setSelectedMonth] = useState(new Date().toISOString().slice(0, 7)); // YYYY-MM
    const [reportData, setReportData] = useState<ReportData | null>(null);

    const handleGenerateReport = () => {
        if (!selectedElectricianId) {
            alert('Por favor, selecione um eletricista.');
            return;
        }

        const electrician = electricians.find(e => e.id === selectedElectricianId);
        if (!electrician) return;

        const [year, month] = selectedMonth.split('-').map(Number);
        const startDate = new Date(year, month - 1, 1);
        const endDate = new Date(year, month, 1);

        const relevantOrders = serviceOrders.filter(o => {
            const orderDate = new Date(o.date);
            return o.paid &&
                o.items.some(i => i.electricianId === electrician.id) &&
                orderDate >= startDate &&
                orderDate < endDate;
        });

        let totalServices = 0;
        let totalParts = 0;
        let totalTravel = 0;
        const details: CommissionDetail[] = [];

        for (const order of relevantOrders) {
            for (const item of order.items) {
                if (item.electricianId === electrician.id) {
                    const baseValue = item.quantity * item.value;
                    let commissionRate = 0;
                    let commissionValue = 0;
                    let itemType: CommissionDetail['itemType'] = 'Serviço';

                    if (item.type === 'product' && electrician.commissionParts > 0) {
                        commissionRate = electrician.commissionParts;
                        itemType = 'Peça';
                    } else if (item.type === 'service') {
                        if (item.description.toLowerCase().includes('deslocamento') && electrician.commissionTravel > 0) {
                            commissionRate = electrician.commissionTravel;
                            itemType = 'Deslocamento';
                        } else if (electrician.commissionServices > 0) {
                            commissionRate = electrician.commissionServices;
                            itemType = 'Serviço';
                        }
                    }

                    if (commissionRate > 0) {
                        commissionValue = baseValue * (commissionRate / 100);
                        
                        if (itemType === 'Peça') totalParts += commissionValue;
                        else if (itemType === 'Deslocamento') totalTravel += commissionValue;
                        else totalServices += commissionValue;

                        details.push({
                            osNumber: order.osNumber,
                            date: new Date(order.date).toLocaleDateString('pt-BR'),
                            itemDescription: item.description,
                            itemType,
                            baseValue,
                            commissionRate,
                            commissionValue,
                        });
                    }
                }
            }
        }
        
        setReportData({
            electricianName: electrician.name,
            period: `${String(month).padStart(2, '0')}/${year}`,
            totalServices,
            totalParts,
            totalTravel,
            grandTotal: totalServices + totalParts + totalTravel,
            details,
        });
    };
    
    const resetForm = () => {
        setReportData(null);
    }

    return (
        <div 
            className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4 transition-opacity"
            aria-modal="true"
            role="dialog"
            onClick={onClose}
        >
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-4xl max-h-[90vh] flex flex-col transform transition-all" onClick={(e) => e.stopPropagation()}>
                <header className="p-4 flex justify-between items-center border-b border-gray-200 dark:border-gray-700 flex-shrink-0">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-white">Relatório Detalhado de Comissões</h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </header>
                
                <main className="p-6 space-y-6 overflow-y-auto">
                    {!reportData ? (
                        <div className="space-y-4">
                            <p className="text-gray-600 dark:text-gray-400">Selecione o eletricista e o período para gerar o relatório de comissões.</p>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 p-4 bg-gray-50 dark:bg-gray-900/50 rounded-lg">
                                <div className="md:col-span-2">
                                    <label htmlFor="electrician" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Eletricista</label>
                                    <select id="electrician" value={selectedElectricianId} onChange={e => setSelectedElectricianId(Number(e.target.value))} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text">
                                        <option value="">Selecione um eletricista</option>
                                        {electricians.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="month" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Mês/Ano</label>
                                    <input type="month" id="month" value={selectedMonth} onChange={e => setSelectedMonth(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text" />
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div>
                             <div className="flex justify-between items-start mb-4">
                                <div>
                                    <h3 className="text-xl font-bold text-gray-800 dark:text-white">{reportData.electricianName}</h3>
                                    <p className="text-gray-500 dark:text-gray-400">Período de Referência: {reportData.period}</p>
                                </div>
                                <div className="flex items-center gap-2">
                                    <button onClick={resetForm} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600">
                                        &larr; Nova Consulta
                                    </button>
                                    <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-agro-text rounded-md shadow-sm hover:bg-agro-text-hover">
                                        <PrintIcon /> Imprimir
                                    </button>
                                </div>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                                <ReportSummaryCard title="Comissão (Serviços)" value={formatCurrency(reportData.totalServices)} icon={<WrenchScrewdriverIcon className="h-5 w-5 text-blue-600 dark:text-blue-400" />} />
                                <ReportSummaryCard title="Comissão (Peças)" value={formatCurrency(reportData.totalParts)} icon={<CubeIcon className="h-5 w-5 text-purple-600 dark:text-purple-400" />} />
                                <ReportSummaryCard title="Comissão (Desloc.)" value={formatCurrency(reportData.totalTravel)} icon={<WrenchScrewdriverIcon className="h-5 w-5 text-orange-600 dark:text-orange-400" />} />
                                <ReportSummaryCard title="Comissão Total" value={formatCurrency(reportData.grandTotal)} icon={<CurrencyDollarIcon className="h-5 w-5 text-green-600 dark:text-green-400" />} />
                            </div>

                            <h4 className="font-semibold text-gray-800 dark:text-white mb-2">Detalhes</h4>
                            <div className="overflow-x-auto border border-gray-200 dark:border-gray-700 rounded-lg">
                                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                        <tr>
                                            <th className="px-4 py-2">O.S.</th>
                                            <th className="px-4 py-2">Data</th>
                                            <th className="px-4 py-2">Item</th>
                                            <th className="px-4 py-2 text-center">Tipo</th>
                                            <th className="px-4 py-2 text-right">Valor Base</th>
                                            <th className="px-4 py-2 text-right">%</th>
                                            <th className="px-4 py-2 text-right">Comissão</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {reportData.details.map((item, index) => (
                                            <tr key={index} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600/20">
                                                <td className="px-4 py-2 font-mono">#{item.osNumber}</td>
                                                <td className="px-4 py-2">{item.date}</td>
                                                <td className="px-4 py-2 font-medium text-gray-900 dark:text-white">{item.itemDescription}</td>
                                                <td className="px-4 py-2 text-center">
                                                     <span className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                                                        item.itemType === 'Serviço' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-300' :
                                                        item.itemType === 'Peça' ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-300' :
                                                        'bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-300'
                                                     }`}>{item.itemType}</span>
                                                </td>
                                                <td className="px-4 py-2 text-right">{formatCurrency(item.baseValue)}</td>
                                                <td className="px-4 py-2 text-right">{item.commissionRate}%</td>
                                                <td className="px-4 py-2 text-right font-bold text-green-600 dark:text-green-400">{formatCurrency(item.commissionValue)}</td>
                                            </tr>
                                        ))}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                </main>
                
                <footer className="flex justify-end gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 flex-shrink-0">
                    {!reportData ? (
                        <button onClick={handleGenerateReport} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-agro-text border border-transparent rounded-md shadow-sm hover:bg-agro-text-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-agro-text">
                            <DocumentChartBarIcon />
                            Gerar Relatório
                        </button>
                    ) : (
                         <button onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600">
                            Fechar
                        </button>
                    )}
                </footer>
            </div>
        </div>
    );
};

export default CommissionReportModal;
