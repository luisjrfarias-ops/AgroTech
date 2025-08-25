
import React, { useState, useMemo } from 'react';
import { SearchIcon, PlusIcon } from './Icons';
import ServiceOrderForm from './ServiceOrderForm';
import ServiceOrderDetail from './ServiceOrderDetail';
import { ServiceOrderType, CompanyInfoType, Client, EquipmentType, EletricistaType, DepartmentType, User } from '../types';

const StatusBadge: React.FC<{ status: ServiceOrderType['status']; signed?: boolean }> = ({ status, signed }) => {
  const baseClasses = 'px-2.5 py-0.5 text-xs font-semibold rounded-full';
  
  if (signed) {
    return <span className={`${baseClasses} bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200`}>Assinada</span>;
  }

  const statusClasses = {
    'Aberta': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
    'Em andamento': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
    'Concluída': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    'Cancelada': 'bg-red-100 text-red-800 dark:bg-red-700 dark:text-red-200',
  };
  return <span className={`${baseClasses} ${statusClasses[status]}`}>{status}</span>;
};

interface ServiceOrderCardProps {
    osNumber: number;
    clientName: string;
    equipment: string;
    farm: string;
    status: ServiceOrderType['status'];
    signed?: boolean;
    paid?: boolean;
    onClick: () => void;
}

const ServiceOrderCard: React.FC<ServiceOrderCardProps> = ({ osNumber, clientName, equipment, farm, status, signed, paid, onClick }) => {
  return (
    <div 
        onClick={onClick}
        className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 hover:shadow-lg hover:border-agro-text dark:hover:border-agro-text transition-all duration-200 cursor-pointer flex items-center justify-between"
    >
        <div>
            <h3 className="font-bold text-lg text-gray-800 dark:text-white"><span className="font-mono text-base text-gray-500 dark:text-gray-400">#{osNumber}</span> {clientName}</h3>
            <div className="text-sm text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-2 flex-wrap">
                <span>{equipment}</span>
                <span className="hidden sm:inline">•</span>
                <span>{farm}</span>
            </div>
        </div>
        <div className="flex items-center gap-4 ml-4 flex-shrink-0">
             <StatusBadge status={status} signed={signed} />
             {paid && (
                <div className="flex items-center gap-2 p-2 rounded-md bg-green-50 dark:bg-green-900/20">
                    <span className={`text-sm font-medium select-none text-agro-text`}>Paga</span>
                </div>
             )}
        </div>
    </div>
  );
};

interface ServiceOrderProps {
  companyInfo: CompanyInfoType;
  serviceOrders: ServiceOrderType[];
  clients: Client[];
  equipment: EquipmentType[];
  electricians: EletricistaType[];
  departments: DepartmentType[];
  onSave: (order: ServiceOrderType) => void;
  onUpdateOrder: (order: ServiceOrderType) => void;
  currentUser: User;
}

const ServiceOrder: React.FC<ServiceOrderProps> = ({ companyInfo, serviceOrders, clients, equipment, electricians, departments, onSave, onUpdateOrder, currentUser }) => {
    const [searchTerm, setSearchTerm] = useState('');
    const [view, setView] = useState<'list' | 'form' | 'detail'>('list');
    const [selectedOrder, setSelectedOrder] = useState<ServiceOrderType | null>(null);
  
    const filteredServiceOrders = useMemo(() =>
      serviceOrders
        .filter(order =>
            order.clientName.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.equipment.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.farm.toLowerCase().includes(searchTerm.toLowerCase()) ||
            order.osNumber.toString().includes(searchTerm)
        )
        .sort((a, b) => b.osNumber - a.osNumber),
    [searchTerm, serviceOrders]
    );
  
    const handleSave = (orderToSave: ServiceOrderType) => {
      onSave(orderToSave);
      setView('list');
      setSelectedOrder(null);
    };

    const handleSelectOrder = (order: ServiceOrderType) => {
        setSelectedOrder(order);
        setView('detail');
    }

    const handleEditOrder = (order: ServiceOrderType) => {
        setSelectedOrder(order);
        setView('form');
    }
    
    const handleCancelForm = () => {
        setView('list');
        setSelectedOrder(null);
    }
  
    if (view === 'form') {
      return <ServiceOrderForm 
                onCancel={handleCancelForm} 
                onSave={handleSave} 
                orderToEdit={selectedOrder} 
                clients={clients}
                equipment={equipment}
                electricians={electricians}
                departments={departments}
                currentUser={currentUser}
             />;
    }

    if (view === 'detail' && selectedOrder) {
        return <ServiceOrderDetail 
                  order={selectedOrder} 
                  companyInfo={companyInfo} 
                  onBack={() => setView('list')} 
                  onEdit={handleEditOrder} 
                  onUpdateOrder={onUpdateOrder}
                  currentUser={currentUser}
               />;
    }
  
    return (
      <div className="space-y-6">
        <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div>
              <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Ordens de Serviço</h1>
              <p className="mt-1 text-gray-600 dark:text-gray-400">Acompanhe e gerencie os serviços prestados.</p>
          </div>
          <div className="w-full sm:w-auto flex items-center gap-2">
              <div className="relative w-full sm:w-64">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400">
                      <SearchIcon />
                  </span>
                  <input
                      type="text"
                      placeholder="Pesquisar..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full p-2 pl-10 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text"
                      aria-label="Pesquisar ordem de serviço"
                  />
              </div>
              <button
                  onClick={() => { setSelectedOrder(null); setView('form'); }}
                  className="flex items-center justify-center gap-2 w-auto bg-agro-text text-white px-4 py-2 rounded-lg font-semibold hover:bg-agro-text-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-agro-text-hover dark:focus:ring-offset-gray-900 transition-colors duration-300"
                  aria-label="Adicionar nova ordem de serviço"
              >
                  <PlusIcon />
                  <span className="hidden sm:inline">Nova O.S.</span>
              </button>
          </div>
        </header>
  
        <div className="space-y-4">
          {filteredServiceOrders.length > 0 ? (
            filteredServiceOrders.map(order => 
                <ServiceOrderCard 
                    key={order.id}
                    osNumber={order.osNumber}
                    clientName={order.clientName}
                    equipment={order.equipment}
                    farm={order.farm}
                    status={order.status}
                    signed={order.signed}
                    paid={order.paid}
                    onClick={() => handleSelectOrder(order)}
                />
            )
          ) : (
            <div className="text-center py-12">
              <p className="text-gray-500 dark:text-gray-400">Nenhuma ordem de serviço encontrada.</p>
            </div>
          )}
        </div>
      </div>
    );
  };
  
  export default ServiceOrder;