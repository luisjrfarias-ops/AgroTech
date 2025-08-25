import React, { useState, useMemo } from 'react';
import { ServiceOrderType, FinancialEntry, DepartmentType } from '../types';
import { PlusIcon, ArrowUpCircleIcon, ArrowDownCircleIcon, CalendarDaysIcon, CheckCircleIcon, CurrencyDollarIcon, CheckIcon as ConfirmIcon, EllipsisHorizontalIcon } from './Icons';
import FinancialEntryForm from './FinancialEntryForm';

const formatCurrency = (value: number) => {
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
};

const getTotalValue = (order: ServiceOrderType) => {
    return order.items.reduce((sum, item) => sum + (item.quantity * item.value), 0);
};

interface SummaryCardProps {
    title: string;
    value: string;
    icon: React.ReactNode;
    subtext?: string;
}
const SummaryCard: React.FC<SummaryCardProps> = ({ title, value, icon, subtext }) => (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 flex justify-between items-center">
        <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-2xl font-bold text-gray-800 dark:text-white mt-1">{value}</p>
            {subtext && <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{subtext}</p>}
        </div>
        {icon}
    </div>
);

interface FinanceProps {
    serviceOrders: ServiceOrderType[];
    onUpdateOrders: React.Dispatch<React.SetStateAction<ServiceOrderType[]>>;
    financialEntries: FinancialEntry[];
    onSaveEntry: (entryData: Omit<FinancialEntry, 'id'>, id?: number) => void;
    departments: DepartmentType[];
}

const Finance: React.FC<FinanceProps> = ({ serviceOrders, onUpdateOrders, financialEntries, onSaveEntry, departments }) => {
    const [activeTab, setActiveTab] = useState('Pagamentos de O.S.');
    const [isFormOpen, setIsFormOpen] = useState(false);

    const handleSaveEntry = (newEntryData: Omit<FinancialEntry, 'id'>) => {
        onSaveEntry(newEntryData);
        setIsFormOpen(false);
    };

    const summary = useMemo(() => {
        const pendingOS = serviceOrders.filter(o => !o.paid);
        const toReceiveFromOS = pendingOS.reduce((sum, o) => sum + getTotalValue(o), 0);
        
        const now = new Date();
        const receivedThisMonth = serviceOrders
            .filter(o => o.paid && new Date(o.date).getMonth() === now.getMonth() && new Date(o.date).getFullYear() === now.getFullYear())
            .reduce((sum, o) => sum + getTotalValue(o), 0);
            
        const pendingManualExpenses = financialEntries
            .filter(e => e.type === 'expense' && e.status === 'Pendente')
            .reduce((sum, e) => sum + e.amount, 0);

        const pendingManualRevenues = financialEntries
            .filter(e => e.type === 'revenue' && e.status === 'Pendente')
            .reduce((sum, e) => sum + e.amount, 0);

        const paidThisMonthManual = financialEntries
            .filter(e => e.type === 'expense' && e.status === 'Pago' && new Date(e.dueDate).getMonth() === now.getMonth())
            .reduce((sum, e) => sum + e.amount, 0);

        return {
            toReceive: toReceiveFromOS + pendingManualRevenues,
            toPay: pendingManualExpenses,
            pendingOSValue: toReceiveFromOS,
            pendingOSCount: pendingOS.length,
            receivedThisMonth: receivedThisMonth,
            paidThisMonth: paidThisMonthManual,
        };
    }, [serviceOrders, financialEntries]);

    const handleConfirmPayment = (orderId: number) => {
        onUpdateOrders(prevOrders => prevOrders.map(o => o.id === orderId ? { ...o, paid: true, status: 'Concluída' } : o));
    };

    const pendingOrders = useMemo(() => serviceOrders.filter(o => !o.paid), [serviceOrders]);

    const allReceivables = useMemo(() => {
        const fromManual = financialEntries
            .filter(e => e.type === 'revenue')
            .map(entry => ({
                id: `manual-${entry.id}`,
                description: entry.description,
                subDescription: entry.notes || '',
                amount: entry.amount,
                dueDate: new Date(entry.dueDate),
                status: entry.status
            }));
        
        return fromManual.sort((a,b) => a.dueDate.getTime() - b.dueDate.getTime());
    }, [financialEntries]);

    return (
        <div className="space-y-6">
            <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Financeiro</h1>
                    <p className="mt-1 text-gray-600 dark:text-gray-400">Controle de contas a pagar e a receber.</p>
                </div>
                <button onClick={() => setIsFormOpen(true)} className="flex items-center justify-center gap-2 w-auto bg-agro-text text-white px-4 py-2 rounded-lg font-semibold hover:bg-agro-text-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-agro-text-hover dark:focus:ring-offset-gray-900 transition-colors duration-300">
                    <PlusIcon />
                    <span>Novo Lançamento</span>
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                <SummaryCard title="A Receber (Pendente)" value={formatCurrency(summary.toReceive)} icon={<ArrowUpCircleIcon className="text-green-500" />} />
                <SummaryCard title="A Pagar (Pendente)" value={formatCurrency(summary.toPay)} icon={<ArrowDownCircleIcon className="text-red-500" />} />
                <SummaryCard title="O.S. Pendentes" value={formatCurrency(summary.pendingOSValue)} icon={<CalendarDaysIcon className="text-orange-500" />} subtext={`${summary.pendingOSCount} O.S.`} />
                <SummaryCard title="Recebido no Mês" value={formatCurrency(summary.receivedThisMonth)} icon={<CheckCircleIcon className="text-blue-500" />} />
                <SummaryCard title="Pago no Mês" value={formatCurrency(summary.paidThisMonth)} icon={<CurrencyDollarIcon className="text-gray-500" />} />
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
                <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav className="-mb-px flex space-x-6 px-6" aria-label="Tabs">
                        {['Pagamentos de O.S.', 'Contas a Receber', 'Contas a Pagar'].map(tab => (
                            <button
                                key={tab}
                                onClick={() => setActiveTab(tab)}
                                className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                                    activeTab === tab
                                        ? 'border-agro-text text-agro-text'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:border-gray-500'
                                }`}
                                 aria-current={activeTab === tab ? 'page' : undefined}
                            >
                                {tab}
                            </button>
                        ))}
                    </nav>
                </div>
                
                <div className="p-6">
                    {activeTab === 'Pagamentos de O.S.' && (
                        <div>
                            <div className="flex justify-between items-center mb-4">
                                <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Ordens de Serviço Aguardando Pagamento</h2>
                                <span className="px-3 py-1 text-sm font-medium bg-gray-100 dark:bg-gray-700 rounded-full">{summary.pendingOSCount} O.S. pendente</span>
                            </div>
                            
                            <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                        <tr>
                                            <th scope="col" className="px-6 py-3">O.S.</th>
                                            <th scope="col" className="px-6 py-3">Cliente</th>
                                            <th scope="col" className="px-6 py-3">Valor Total</th>
                                            <th scope="col" className="px-6 py-3">Vencimento</th>
                                            <th scope="col" className="px-6 py-3">Status</th>
                                            <th scope="col" className="px-6 py-3 text-center">Ação</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                        {pendingOrders.map(order => (
                                            <tr key={order.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600/20">
                                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                                    <div>#{order.osNumber}</div>
                                                    <div className="text-xs text-gray-500">Finalizada em {new Date(order.date).toLocaleDateString('pt-BR')}</div>
                                                </td>
                                                <td className="px-6 py-4">{order.clientName}</td>
                                                <td className="px-6 py-4 font-bold text-gray-800 dark:text-gray-200">{formatCurrency(getTotalValue(order))}</td>
                                                <td className="px-6 py-4">
                                                    {order.dueDate ? (
                                                        <div className="flex flex-col">
                                                            <span>{new Date(order.dueDate).toLocaleDateString('pt-BR')}</span>
                                                        </div>
                                                    ) : 'N/A'}
                                                </td>
                                                <td className="px-6 py-4">
                                                    <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                                                        Aguardando Pagamento
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-center">
                                                    <button 
                                                        onClick={() => handleConfirmPayment(order.id)}
                                                        className="flex items-center justify-center gap-2 w-full bg-agro-text text-white px-3 py-1.5 rounded-lg font-semibold text-xs hover:bg-agro-text-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-agro-text-hover dark:focus:ring-offset-gray-900 transition-colors duration-300">
                                                        <ConfirmIcon />
                                                        Confirmar Pagamento
                                                    </button>
                                                </td>
                                            </tr>
                                        ))}
                                        {pendingOrders.length === 0 && (
                                            <tr>
                                                <td colSpan={6} className="text-center py-8 text-gray-500 dark:text-gray-400">
                                                    Nenhuma ordem de serviço pendente de pagamento.
                                                </td>
                                            </tr>
                                        )}
                                    </tbody>
                                </table>
                            </div>
                        </div>
                    )}
                    {activeTab === 'Contas a Receber' && (
                        <div className="overflow-x-auto">
                             <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th scope="col" className="px-6 py-3">Descrição</th>
                                        <th scope="col" className="px-6 py-3">Valor</th>
                                        <th scope="col" className="px-6 py-3">Vencimento</th>
                                        <th scope="col" className="px-6 py-3">Status</th>
                                        <th scope="col" className="px-6 py-3 text-right">Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {allReceivables.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="text-center py-8 text-gray-500 dark:text-gray-400">
                                                Nenhum lançamento encontrado.
                                            </td>
                                        </tr>
                                    ) : (
                                        allReceivables.map(item => (
                                            <tr key={item.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600/20">
                                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                                    <div>{item.description}</div>
                                                    {item.subDescription && <div className="text-xs text-gray-500">{item.subDescription}</div>}
                                                </td>
                                                <td className="px-6 py-4 font-semibold text-gray-800 dark:text-gray-200">{formatCurrency(item.amount)}</td>
                                                <td className="px-6 py-4">{item.dueDate.toLocaleDateString('pt-BR')}</td>
                                                <td className="px-6 py-4">
                                                     <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${item.status === 'Pendente' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'}`}>
                                                        {item.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button className="p-1 text-gray-500 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 dark:text-gray-400 dark:hover:text-white">
                                                        <EllipsisHorizontalIcon />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                     {activeTab === 'Contas a Pagar' && (
                        <div className="overflow-x-auto">
                            <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                    <tr>
                                        <th scope="col" className="px-6 py-3">Descrição</th>
                                        <th scope="col" className="px-6 py-3">Valor</th>
                                        <th scope="col" className="px-6 py-3">Vencimento</th>
                                        <th scope="col" className="px-6 py-3">Status</th>
                                        <th scope="col" className="px-6 py-3 text-right">Ações</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {financialEntries.filter(e => e.type === 'expense').length === 0 ? (
                                        <tr>
                                            <td colSpan={5} className="text-center py-8 text-gray-500 dark:text-gray-400">
                                                Nenhum lançamento encontrado.
                                            </td>
                                        </tr>
                                    ) : (
                                        financialEntries.filter(e => e.type === 'expense').map(entry => (
                                            <tr key={entry.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600/20">
                                                <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                                                    <div>{entry.description}</div>
                                                    {entry.notes && <div className="text-xs text-gray-500">{entry.notes}</div>}
                                                </td>
                                                <td className="px-6 py-4 font-semibold text-red-600 dark:text-red-400">{formatCurrency(entry.amount)}</td>
                                                <td className="px-6 py-4">{new Date(entry.dueDate).toLocaleDateString('pt-BR')}</td>
                                                <td className="px-6 py-4">
                                                    <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${entry.status === 'Pendente' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' : 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'}`}>
                                                        {entry.status}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-4 text-right">
                                                    <button className="p-1 text-gray-500 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 dark:text-gray-400 dark:hover:text-white">
                                                        <EllipsisHorizontalIcon />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    )}
                </div>
            </div>
            {isFormOpen && <FinancialEntryForm onClose={() => setIsFormOpen(false)} onSave={handleSaveEntry} departments={departments} />}
        </div>
    );
};

export default Finance;
