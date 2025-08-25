
import React, { useState, useMemo, useEffect } from 'react';
import Sidebar from './Sidebar';
import Clients from './Clients';
import Equipment from './Equipment';
import ServiceOrder from './ServiceOrder';
import Settings from './Settings';
import Finance from './Finance';
import Eletricistas from './Eletricistas';
import Reports from './Reports';
import Departments from './Departments';
import { CompanyInfoType, Client, ServiceOrderType, EletricistaType, EquipmentType, FinancialEntry, DepartmentType, User } from '../types';
import { PlusIcon, ClockIcon, CurrencyDollarIcon, CreditCardIcon, ChartTrendingUpIcon, DocumentClipboardIcon } from './Icons';

// All the data and state management is now in App.tsx

interface HomeProps {
  onLogout: () => void;
  currentUser: User;
  companyInfo: CompanyInfoType;
  onSaveCompanyInfo: (info: CompanyInfoType) => void;
  clients: Client[];
  onSaveClient: (clientData: Omit<Client, 'id'>, id?: number) => void;
  equipment: EquipmentType[];
  onSaveEquipment: (equipData: Omit<EquipmentType, 'id'>, id?: number) => void;
  electricians: EletricistaType[];
  onSaveEletricista: (eletricistaData: Omit<EletricistaType, 'id'>, id?: number) => void;
  serviceOrders: ServiceOrderType[];
  onUpdateServiceOrders: React.Dispatch<React.SetStateAction<ServiceOrderType[]>>;
  onSaveServiceOrder: (orderData: ServiceOrderType) => void;
  onUpdateServiceOrder: (updatedOrder: ServiceOrderType) => void;
  financialEntries: FinancialEntry[];
  onSaveFinancialEntry: (entryData: Omit<FinancialEntry, 'id'>, id?: number) => void;
  departments: DepartmentType[];
  onSaveDepartment: (name: string) => void;
  users: User[];
  onSaveUser: (userData: Omit<User, 'id'>, id?: number) => void;
}

const getTotalValue = (order: ServiceOrderType) => {
    if (!order || !order.items) return 0;
    return order.items.reduce((sum, item) => sum + (item.quantity * item.value), 0);
};

const Dashboard = ({ serviceOrders, setActivePage }: { serviceOrders: ServiceOrderType[], setActivePage: (page: string) => void }) => {
    
    const stats = useMemo(() => {
        const now = new Date();
        const currentMonth = now.getMonth();
        const currentYear = now.getFullYear();

        const osEmAndamento = serviceOrders.filter(o => o.status === 'Em andamento').length;
        
        const osAReceberOrders = serviceOrders.filter(o => o.status === 'Concluída' && !o.paid);
        const osAReceber = osAReceberOrders.length;
        const valorAReceber = osAReceberOrders.reduce((sum, o) => sum + getTotalValue(o), 0);

        const valorRecebidoMes = serviceOrders
            .filter(o => {
                const orderDate = new Date(o.date);
                return o.paid && 
                       orderDate.getMonth() === currentMonth && 
                       orderDate.getFullYear() === currentYear;
            })
            .reduce((sum, o) => sum + getTotalValue(o), 0);

        return {
            osEmAndamento,
            osAReceber,
            valorAReceber,
            valorRecebidoMes
        };
    }, [serviceOrders]);

    const recentOrders = useMemo(() => 
        [...serviceOrders]
        .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
        .slice(0, 5), 
    [serviceOrders]);

    const formatCurrency = (value: number) => {
        return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    };

    const StatCard = ({ title, value, subtitle, icon, colorClass }) => (
        <div className="bg-white dark:bg-gray-800 p-5 rounded-2xl shadow-lg flex items-start justify-between space-x-4 border border-gray-200 dark:border-gray-700">
            <div>
                <p className="text-sm text-gray-500 dark:text-gray-400">{title}</p>
                <p className="text-3xl font-bold text-gray-800 dark:text-white mt-2">{value}</p>
                <p className="text-xs text-gray-400 dark:text-gray-500 mt-1">{subtitle}</p>
            </div>
            <div className={`p-2 rounded-lg text-white ${colorClass}`}>
                {icon}
            </div>
        </div>
    );
    
    const RecentOSCard = ({ order }) => (
        <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl flex items-center space-x-4">
            <div className="p-3 bg-green-100 dark:bg-green-900/50 rounded-full">
                <DocumentClipboardIcon className="text-green-600 dark:text-green-400" />
            </div>
            <div className="flex-1">
                <div className="flex items-center gap-4">
                    <h3 className="font-bold text-gray-800 dark:text-white">OS #{order.osNumber}</h3>
                    <span className={`px-2.5 py-0.5 text-xs font-semibold rounded-full ${order.status === 'Concluída' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'}`}>{order.status.toLowerCase()}</span>
                    <span className="px-2.5 py-0.5 text-xs font-semibold rounded-full bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">normal</span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">{order.clientName}</p>
                 <div className="flex items-center gap-2 text-xs text-gray-500 dark:text-gray-400 mt-1">
                    <ClockIcon className="w-4 h-4" />
                    <span>{new Date(order.date).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(',', ' às')}</span>
                </div>
            </div>
        </div>
    );

    return (
        <div className="space-y-8">
            <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                <div>
                    <h1 className="text-4xl font-bold text-gray-800 dark:text-white tracking-tight">Dashboard</h1>
                    <p className="mt-1 text-gray-600 dark:text-gray-400">Visão geral do sistema AgroTech</p>
                </div>
                <button 
                    onClick={() => setActivePage('Ordens de Serviço')}
                    className="flex items-center justify-center gap-2 w-full sm:w-auto bg-agro-text text-white px-4 py-2.5 rounded-lg font-semibold hover:bg-agro-text-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-agro-text-hover dark:focus:ring-offset-gray-900 transition-colors duration-300 shadow-md">
                    <PlusIcon />
                    <span>Nova OS</span>
                </button>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatCard 
                    title="O.S. em Andamento" 
                    value={stats.osEmAndamento}
                    subtitle="Serviços em execução no campo"
                    icon={<ClockIcon className="text-orange-500" />}
                    colorClass="bg-orange-100 dark:bg-orange-900/50"
                />
                 <StatCard 
                    title="O.S. a Receber" 
                    value={stats.osAReceber}
                    subtitle="Serviços finalizados aguardando pagamento"
                    icon={<CurrencyDollarIcon className="text-yellow-500" />}
                    colorClass="bg-yellow-100 dark:bg-yellow-900/50"
                />
                 <StatCard 
                    title="Valor a Receber" 
                    value={formatCurrency(stats.valorAReceber)}
                    subtitle="Total pendente de pagamento"
                    icon={<CreditCardIcon className="text-red-500" />}
                    colorClass="bg-red-100 dark:bg-red-900/50"
                />
                 <StatCard 
                    title="Valor Recebido no Mês" 
                    value={formatCurrency(stats.valorRecebidoMes)}
                    subtitle="Faturamento no mês atual"
                    icon={<ChartTrendingUpIcon className="text-green-500" />}
                    colorClass="bg-green-100 dark:bg-green-900/50"
                />
            </div>

            <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl shadow-lg border border-gray-200 dark:border-gray-700">
                <div className="flex justify-between items-center mb-4">
                    <h2 className="text-2xl font-bold text-gray-800 dark:text-white">Ordens de Serviço Recentes</h2>
                    <button onClick={() => setActivePage('Ordens de Serviço')} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600">
                        Ver todas
                    </button>
                </div>
                <div className="space-y-4">
                    {recentOrders.length > 0 ? (
                        recentOrders.map(order => <RecentOSCard key={order.id} order={order} />)
                    ) : (
                         <div className="text-center py-8">
                             <p className="text-gray-500 dark:text-gray-400">Nenhuma ordem de serviço recente.</p>
                         </div>
                    )}
                </div>
            </div>
        </div>
    );
};

const Home: React.FC<HomeProps> = ({ 
    onLogout, 
    currentUser,
    companyInfo,
    onSaveCompanyInfo,
    clients,
    onSaveClient,
    equipment,
    onSaveEquipment,
    electricians,
    onSaveEletricista,
    serviceOrders,
    onUpdateServiceOrders,
    onSaveServiceOrder,
    onUpdateServiceOrder,
    financialEntries,
    onSaveFinancialEntry,
    departments,
    onSaveDepartment,
    users,
    onSaveUser
}) => {
  const [activePage, setActivePage] = useState('Dashboard');

  const electricianAllowedPages = ['Dashboard', 'Eletricistas', 'Ordens de Serviço'];

  // Effect to handle navigation restriction and default page for electricians
  useEffect(() => {
    if (currentUser.role === 'eletricista' && !electricianAllowedPages.includes(activePage)) {
      setActivePage('Dashboard'); // Default page for electrician
    }
  }, [activePage, currentUser.role]);

  // Filter data based on user role
  const visibleServiceOrders = useMemo(() => {
    if (currentUser.role === 'eletricista') {
      return serviceOrders.filter(order => 
        order.creatorId === currentUser.id ||
        order.items.some(item => item.electricianId === currentUser.electricianId)
      );
    }
    return serviceOrders;
  }, [serviceOrders, currentUser]);

  const visibleElectricians = useMemo(() => {
    if (currentUser.role === 'eletricista') {
      return electricians.filter(e => e.id === currentUser.electricianId);
    }
    return electricians;
  }, [electricians, currentUser]);


  const renderContent = () => {
    // Double-check access before rendering
    if (currentUser.role === 'eletricista' && !electricianAllowedPages.includes(activePage)) {
      return <Dashboard serviceOrders={visibleServiceOrders} setActivePage={setActivePage} />;
    }

    switch (activePage) {
      case 'Dashboard':
        return <Dashboard serviceOrders={visibleServiceOrders} setActivePage={setActivePage} />;
      case 'Clientes':
        return <Clients clients={clients} onSave={onSaveClient} />;
      case 'Equipamentos':
        return <Equipment equipment={equipment} clients={clients} onSave={onSaveEquipment} />;
      case 'Ordens de Serviço':
        return <ServiceOrder 
                    companyInfo={companyInfo} 
                    serviceOrders={visibleServiceOrders} 
                    clients={clients} 
                    equipment={equipment} 
                    electricians={electricians} 
                    departments={departments}
                    onSave={onSaveServiceOrder}
                    onUpdateOrder={onUpdateServiceOrder}
                    currentUser={currentUser}
                />;
      case 'Financeiro':
        return <Finance 
                  serviceOrders={serviceOrders}
                  onUpdateOrders={onUpdateServiceOrders}
                  financialEntries={financialEntries}
                  onSaveEntry={onSaveFinancialEntry}
                  departments={departments}
               />;
      case 'Eletricistas':
        return <Eletricistas 
                  electricians={visibleElectricians} 
                  serviceOrders={serviceOrders} 
                  onSave={onSaveEletricista} 
                  currentUser={currentUser}
               />;
      case 'Relatórios':
        return <Reports 
                  serviceOrders={visibleServiceOrders}
                  clients={clients}
                  electricians={visibleElectricians}
                  financialEntries={financialEntries}
                  departments={departments}
               />;
      case 'Departamentos':
        return <Departments departments={departments} onSave={onSaveDepartment} />;
      case 'Configurações':
        return <Settings 
                    companyInfo={companyInfo} 
                    onSave={onSaveCompanyInfo} 
                    users={users}
                    electricians={electricians}
                    onSaveUser={onSaveUser}
               />;
      default:
        return <Dashboard serviceOrders={visibleServiceOrders} setActivePage={setActivePage} />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-50 dark:bg-gray-900">
      <div className="no-print">
        <Sidebar onLogout={onLogout} activeItem={activePage} setActiveItem={setActivePage} currentUser={currentUser} />
      </div>
      <main className="flex-1 p-8 overflow-y-auto">
        {renderContent()}
      </main>
    </div>
  );
};

export default Home;