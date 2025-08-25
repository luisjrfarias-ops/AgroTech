import React, { useState, useMemo } from 'react';
import { WrenchScrewdriverIcon, ChartTrendingUpIcon, UsersIcon, ChevronDownIcon, DocumentChartBarIcon, CurrencyDollarIcon, ClientsIcon } from './Icons';
import { ServiceOrderType, Client, EletricistaType, FinancialEntry, DepartmentType } from '../types';
import CommissionReportModal from './CommissionReportModal';

const formatCurrency = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const SummaryCard: React.FC<{ title: string; value: string; subtitle: string; icon: React.ReactNode; }> = ({ title, value, subtitle, icon }) => (
    <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 flex items-start justify-between space-x-4">
        <div>
            <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
            <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">{value}</p>
            <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{subtitle}</p>
        </div>
        <div className="p-3 bg-gray-100 dark:bg-gray-700/50 rounded-lg">
            {icon}
        </div>
    </div>
);

const PlaceholderContent: React.FC<{title: string; subtitle: string}> = ({title, subtitle}) => (
     <div className="mt-6 bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 text-center">
        <h2 className="text-lg font-semibold text-gray-800 dark:text-white">{title}</h2>
        <p className="text-gray-500 dark:text-gray-400 mt-2">{subtitle}</p>
    </div>
)

const tabs = ['Financeiro', 'Ordens de Serviço', 'Clientes', 'Eletricistas'];

interface ReportsProps {
    serviceOrders: ServiceOrderType[];
    clients: Client[];
    electricians: EletricistaType[];
    financialEntries: FinancialEntry[];
    departments: DepartmentType[];
}

const Reports: React.FC<ReportsProps> = ({ serviceOrders, clients, electricians, financialEntries, departments }) => {
    const [activeTab, setActiveTab] = useState(tabs[0]); // Start on Financeiro
    const [isReportModalOpen, setIsReportModalOpen] = useState(false);

    const summary = useMemo(() => {
        const paidOrders = serviceOrders.filter(o => o.paid);
        const totalOSThisMonth = serviceOrders.filter(o => new Date(o.date).getMonth() === new Date().getMonth()).length;
        
        const faturamentoTotal = paidOrders.reduce((sum, order) => sum + order.items.reduce((itemSum, item) => itemSum + item.value * item.quantity, 0), 0);
        
        const ticketMedio = paidOrders.length > 0 ? faturamentoTotal / paidOrders.length : 0;
        
        return {
            totalOS: serviceOrders.length,
            totalOSThisMonth: totalOSThisMonth,
            ticketMedio,
            faturamentoTotal,
            totalClients: clients.length,
        }
    }, [serviceOrders, clients]);

    const commissions = useMemo(() => {
        const paidOrders = serviceOrders.filter(o => o.paid);
        return electricians.map(eletricista => {
            let totalCommission = 0;
            for (const order of paidOrders) {
                for (const item of order.items) {
                    if (item.electricianId === eletricista.id) {
                        const baseValue = item.value * item.quantity;
                        if (item.type === 'service') {
                            if (item.description.toLowerCase().includes('deslocamento') && eletricista.commissionTravel > 0) {
                                totalCommission += baseValue * (eletricista.commissionTravel / 100);
                            } else if (eletricista.commissionServices > 0) {
                                totalCommission += baseValue * (eletricista.commissionServices / 100);
                            }
                        }
                        if (item.type === 'product' && eletricista.commissionParts > 0) {
                            totalCommission += baseValue * (eletricista.commissionParts / 100);
                        }
                    }
                }
            }
            return {
                electricianId: eletricista.id,
                electricianName: eletricista.name,
                totalCommission: totalCommission,
            };
        }).filter(c => c.totalCommission > 0);
    }, [serviceOrders, electricians]);

    const financialReportByDept = useMemo(() => {
        const report: { [key: string]: { revenue: number, expense: number } } = {};

        departments.forEach(dep => {
            report[dep.name] = { revenue: 0, expense: 0 };
        });
        report['Não categorizado'] = { revenue: 0, expense: 0 };

        financialEntries.forEach(entry => {
            const departmentName = entry.department || 'Não categorizado';
            if (!report[departmentName]) {
                report[departmentName] = { revenue: 0, expense: 0 };
            }
            if (entry.type === 'revenue') {
                report[departmentName].revenue += entry.amount;
            } else {
                report[departmentName].expense += entry.amount;
            }
        });

        return Object.entries(report).map(([name, data]) => ({
            name,
            revenue: data.revenue,
            expense: data.expense,
            balance: data.revenue - data.expense
        })).filter(item => item.revenue > 0 || item.expense > 0);
    }, [financialEntries, departments]);


    const renderContent = () => {
        switch(activeTab) {
            case 'Financeiro':
                return (
                    <div className="mt-6 bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700">
                        <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                            <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Resultado por Departamento</h2>
                        </div>
                        {financialReportByDept.length > 0 ? (
                             <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                        <tr>
                                            <th scope="col" className="px-6 py-3">Departamento</th>
                                            <th scope="col" className="px-6 py-3 text-right">Receitas</th>
                                            <th scope="col" className="px-6 py-3 text-right">Despesas</th>
                                            <th scope="col" className="px-6 py-3 text-right">Saldo</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                    {financialReportByDept.map(item => (
                                         <tr key={item.name} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600/20">
                                            <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{item.name}</td>
                                            <td className="px-6 py-4 text-right text-green-600 dark:text-green-400">{formatCurrency(item.revenue)}</td>
                                            <td className="px-6 py-4 text-right text-red-600 dark:text-red-400">{formatCurrency(item.expense)}</td>
                                            <td className={`px-6 py-4 text-right font-bold ${item.balance >= 0 ? 'text-gray-800 dark:text-white' : 'text-red-600 dark:text-red-400'}`}>
                                                {formatCurrency(item.balance)}
                                            </td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                             <div className="text-center py-16">
                                <p className="text-gray-600 dark:text-gray-400">Nenhum lançamento financeiro encontrado</p>
                                <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Adicione despesas e receitas no módulo Financeiro para ver os resultados.</p>
                            </div>
                        )}
                    </div>
                );
            case 'Ordens de Serviço':
                 return <PlaceholderContent title="Relatórios de O.S." subtitle="Em breve: Análises sobre status e volume de serviços." />;
            case 'Clientes':
                return <PlaceholderContent title="Relatórios de Clientes" subtitle="Em breve: Análises sobre seus clientes." />;
            case 'Eletricistas':
                return (
                    <div className="mt-6 bg-white dark:bg-gray-800 rounded-xl shadow-md border border-gray-200 dark:border-gray-700">
                        <div className="p-6 flex justify-between items-center border-b border-gray-200 dark:border-gray-700">
                            <h2 className="text-lg font-semibold text-gray-800 dark:text-white">Comissões Pendentes por Eletricista</h2>
                             <button onClick={() => setIsReportModalOpen(true)} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-agro-text bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/40">
                                <DocumentChartBarIcon />
                                Relatório Detalhado
                            </button>
                        </div>
                        {commissions.length > 0 ? (
                             <div className="overflow-x-auto">
                                <table className="w-full text-sm text-left text-gray-500 dark:text-gray-400">
                                    <thead className="text-xs text-gray-700 uppercase bg-gray-50 dark:bg-gray-700 dark:text-gray-400">
                                        <tr>
                                            <th scope="col" className="px-6 py-3">Eletricista</th>
                                            <th scope="col" className="px-6 py-3 text-right">Comissão a Pagar</th>
                                        </tr>
                                    </thead>
                                    <tbody>
                                    {commissions.map(c => (
                                         <tr key={c.electricianId} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600/20">
                                            <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">{c.electricianName}</td>
                                            <td className="px-6 py-4 text-right font-bold text-green-600 dark:text-green-400">{formatCurrency(c.totalCommission)}</td>
                                        </tr>
                                    ))}
                                    </tbody>
                                </table>
                            </div>
                        ) : (
                             <div className="text-center py-16">
                                <p className="text-gray-600 dark:text-gray-400">Nenhuma comissão pendente encontrada</p>
                                <p className="text-sm text-gray-400 dark:text-gray-500 mt-1">Comissões são calculadas de O.S. pagas com eletricistas atribuídos aos serviços.</p>
                            </div>
                        )}
                    </div>
                );
            default:
                return null;
        }
    }

    return (
        <div className="space-y-6">
            <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Relatórios</h1>
                    <p className="mt-1 text-gray-600 dark:text-gray-400">Análise de desempenho do negócio</p>
                </div>
                 <button className="flex items-center justify-between w-40 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600">
                    <span>Últimos 30 dias</span>
                    <ChevronDownIcon />
                </button>
            </header>

            {/* Summary Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <SummaryCard 
                    title="Total de O.S." 
                    value={summary.totalOS.toString()}
                    subtitle={`${summary.totalOSThisMonth} este mês`}
                    icon={<WrenchScrewdriverIcon className="h-8 w-8 text-blue-500" />} 
                />
                <SummaryCard 
                    title="Ticket Médio" 
                    value={formatCurrency(summary.ticketMedio)}
                    subtitle="Por ordem de serviço paga" 
                    icon={<ChartTrendingUpIcon className="text-green-500" />} 
                />
                 <SummaryCard 
                    title="Faturamento Total" 
                    value={formatCurrency(summary.faturamentoTotal)}
                    subtitle="Ordens pagas" 
                    icon={<CurrencyDollarIcon className="text-purple-500" />} 
                />
                 <SummaryCard 
                    title="Clientes Ativos" 
                    value={clients.filter(c => c.status === 'Ativo').length.toString()}
                    subtitle={`${clients.length} total cadastrados`}
                    icon={<UsersIcon className="text-orange-500" />} 
                />
            </div>
            
            {/* Tabs */}
            <div className="bg-gray-100 dark:bg-gray-800/50 p-1 rounded-lg">
                <nav className="flex space-x-1" aria-label="Tabs">
                    {tabs.map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`flex-1 whitespace-nowrap py-2.5 px-1 text-center font-medium text-sm rounded-md transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-offset-gray-100 dark:focus-visible:ring-offset-gray-800 focus-visible:ring-agro-text ${
                                activeTab === tab
                                    ? 'bg-white dark:bg-gray-800 shadow text-agro-text'
                                    : 'text-gray-500 hover:text-gray-700 hover:bg-white/50 dark:text-gray-400 dark:hover:text-white dark:hover:bg-gray-700/50'
                            }`}
                             aria-current={activeTab === tab ? 'page' : undefined}
                        >
                            {tab}
                        </button>
                    ))}
                </nav>
            </div>
            
            {/* Tab Content */}
            <div>
                {renderContent()}
            </div>
            
            {isReportModalOpen && (
                <CommissionReportModal 
                    onClose={() => setIsReportModalOpen(false)}
                    electricians={electricians}
                    serviceOrders={serviceOrders}
                />
            )}

        </div>
    );
};

export default Reports;
