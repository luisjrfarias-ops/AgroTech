
import React, { useState, useMemo } from 'react';
import { SearchIcon, PlusIcon, CardBoltIcon, BoltIcon } from './Icons';
import { EletricistaType, ServiceOrderType, User } from '../types';
import EletricistaForm from './EletricistaForm';

const formatCurrency = (value: number) => value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

const getStatusClass = (status: EletricistaType['status']) => {
    const baseClass = 'text-sm font-semibold';
    switch (status) {
        case 'Disponível': return `${baseClass} text-green-600 dark:text-green-400`;
        case 'Férias': return `${baseClass} text-yellow-600 dark:text-yellow-400`;
        case 'Indisponível': return `${baseClass} text-red-600 dark:text-red-400`;
        default: return `${baseClass} text-gray-500 dark:text-gray-400`;
    }
};

interface EletricistasProps {
  electricians: EletricistaType[];
  serviceOrders: ServiceOrderType[];
  onSave: (eletricistaData: Omit<EletricistaType, 'id'>, id?: number) => void;
  currentUser: User;
}

const Eletricistas: React.FC<EletricistasProps> = ({ electricians, serviceOrders, onSave, currentUser }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [view, setView] = useState<'list' | 'form'>('list');
  const [selectedEletricista, setSelectedEletricista] = useState<EletricistaType | null>(null);

  const canManage = currentUser.role === 'admin' || currentUser.role === 'supervisor';

  const filteredElectricians = useMemo(() =>
    electricians.filter(e =>
      e.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      e.phone.includes(searchTerm)
    ), [searchTerm, electricians]
  );

  const handleSave = (eletricistaData: Omit<EletricistaType, 'id'>) => {
    onSave(eletricistaData, selectedEletricista?.id);
    setView('list');
    setSelectedEletricista(null);
  };

  const handleEdit = (eletricista: EletricistaType) => {
    setSelectedEletricista(eletricista);
    setView('form');
  };

  const handleAddNew = () => {
    setSelectedEletricista(null);
    setView('form');
  };

  const handleCancel = () => {
    setView('list');
    setSelectedEletricista(null);
  }

  if (view === 'form') {
    return <EletricistaForm onCancel={handleCancel} onSave={handleSave} eletricistaToEdit={selectedEletricista} />;
  }

  return (
    <div className="space-y-6">
       {canManage ? (
            <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Eletricistas</h1>
                    <p className="mt-1 text-gray-600 dark:text-gray-400">Gestão da equipe e financeiro</p>
                </div>
                <button
                    onClick={handleAddNew}
                    className="flex items-center justify-center gap-2 w-auto bg-agro-text text-white px-4 py-2 rounded-lg font-semibold hover:bg-agro-text-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-agro-text-hover dark:focus:ring-offset-gray-900 transition-colors duration-300"
                >
                    <PlusIcon />
                    <span>Novo Eletricista</span>
                </button>
            </header>
        ) : (
            <header>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Minhas Informações</h1>
                <p className="mt-1 text-gray-600 dark:text-gray-400">Seu resumo de comissões e ordens de serviço.</p>
            </header>
        )}

      {canManage && (
          <div className="relative w-full">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400">
            <SearchIcon />
            </span>
            <input
            type="text"
            placeholder="Buscar por nome ou telefone..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full p-3 pl-12 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text"
            aria-label="Buscar por eletricista"
            />
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredElectricians.length > 0 ? (
          filteredElectricians.map(eletricista => {
              const now = new Date();
              const currentMonth = now.getMonth();
              const currentYear = now.getFullYear();

              const paidOrdersThisMonth = serviceOrders.filter(o => {
                  const orderDate = new Date(o.date);
                  return o.paid && 
                         orderDate.getMonth() === currentMonth && 
                         orderDate.getFullYear() === currentYear;
              });

              let commissionThisMonth = 0;
              paidOrdersThisMonth.forEach(order => {
                  order.items.forEach(item => {
                      if (item.electricianId === eletricista.id) {
                          const baseValue = item.quantity * item.value;
                          let commissionRate = 0;
                          if (item.type === 'product') {
                              commissionRate = eletricista.commissionParts;
                          } else if (item.type === 'service') {
                              if (item.description.toLowerCase().includes('deslocamento')) {
                                  commissionRate = eletricista.commissionTravel;
                              } else {
                                  commissionRate = eletricista.commissionServices;
                              }
                          }
                          commissionThisMonth += baseValue * (commissionRate / 100);
                      }
                  });
              });

              const pendingPaymentOS = new Set<number>();
              serviceOrders.forEach(order => {
                  if (order.status === 'Concluída' && !order.paid) {
                      order.items.forEach(item => {
                          if (item.electricianId === eletricista.id) {
                              pendingPaymentOS.add(order.id);
                          }
                      });
                  }
              });
              const pendingOSCount = pendingPaymentOS.size;

              const osThisMonth = new Set<number>();
              serviceOrders.forEach(order => {
                  const orderDate = new Date(order.date);
                  if (orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear) {
                      order.items.forEach(item => {
                          if (item.electricianId === eletricista.id) {
                              osThisMonth.add(order.id);
                          }
                      });
                  }
              });
              const osThisMonthCount = osThisMonth.size;

              return (
                  <div 
                      key={eletricista.id}
                      onClick={canManage ? () => handleEdit(eletricista) : undefined}
                      className={`bg-white dark:bg-gray-800 p-5 rounded-xl shadow-md border border-gray-200 dark:border-gray-700 space-y-3 flex flex-col transition-all duration-200 ${canManage ? 'cursor-pointer hover:border-agro-text' : ''}`}
                  >
                      <div className="flex justify-between items-start">
                          <div>
                              <p className="text-sm font-medium text-gray-600 dark:text-gray-400">{eletricista.name}</p>
                              <p className="text-3xl font-bold text-gray-800 dark:text-white mt-1">{formatCurrency(commissionThisMonth)}</p>
                          </div>
                          <CardBoltIcon className="text-green-500" />
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">{pendingOSCount} O.S. pendentes de pagamento</p>
                      
                      <div className="flex-grow"></div>

                      <div className="flex justify-between items-center text-sm text-gray-500 dark:text-gray-400 border-t border-gray-200 dark:border-gray-700 pt-2">
                          <span>Este mês:</span>
                          <span className="font-semibold text-gray-700 dark:text-gray-300">{osThisMonthCount} O.S.</span>
                      </div>
                      <div className="text-center bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-300 text-xs font-medium py-1.5 px-3 rounded-lg">
                          💰 Relatório fecha dia 30
                      </div>
                      <div>
                          <p className={getStatusClass(eletricista.status)}>{eletricista.status}</p>
                      </div>
                  </div>
              )
          })
        ) : (
          <div className="col-span-full bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 sm:p-8 lg:p-12 text-center border border-gray-200 dark:border-gray-700">
            <div className="flex flex-col items-center justify-center text-gray-500 dark:text-gray-400">
              <BoltIcon />
              <p className="mt-4 text-lg font-semibold text-gray-800 dark:text-gray-200">Nenhum eletricista encontrado</p>
              <p className="mt-2 text-sm">Clique em 'Novo Eletricista' para começar.</p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Eletricistas;
