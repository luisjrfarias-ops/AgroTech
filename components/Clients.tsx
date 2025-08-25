import React, { useState, useMemo } from 'react';
import { SearchIcon, PlusIcon } from './Icons';
import ClientForm from './ClientForm';
import { Client, ClientStatus } from '../types';

const StatusBadge: React.FC<{ status: ClientStatus }> = ({ status }) => {
  const baseClasses = 'px-2.5 py-0.5 text-xs font-semibold rounded-full';
  const statusClasses = {
    Ativo: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
    Inativo: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
  };
  return <span className={`${baseClasses} ${statusClasses[status]}`}>{status}</span>;
};

interface ClientCardProps extends Client {
    onClick: () => void;
}

const ClientCard: React.FC<ClientCardProps> = ({ name, cpfCnpj, farm, status, onClick }) => {
  return (
    <div 
      onClick={onClick}
      className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 hover:shadow-lg hover:border-agro-text dark:hover:border-agro-text transition-all duration-200 cursor-pointer">
      <h3 className="font-bold text-lg text-gray-800 dark:text-white">{name}</h3>
      <div className="text-sm text-gray-500 dark:text-gray-400 mt-1 flex items-center gap-4 flex-wrap">
        <span>CPF/CNPJ: {cpfCnpj}</span>
        <span className="hidden sm:inline">•</span>
        <span>Fazenda: {farm}</span>
        <div className="sm:ml-auto">
             <StatusBadge status={status} />
        </div>
      </div>
    </div>
  );
};

interface ClientsProps {
  clients: Client[];
  onSave: (clientData: Omit<Client, 'id'>, id?: number) => void;
}

const Clients: React.FC<ClientsProps> = ({ clients, onSave }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [view, setView] = useState<'list' | 'form'>('list');
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  const filteredClients = useMemo(() =>
    clients.filter(client =>
      client.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.cpfCnpj.toLowerCase().includes(searchTerm.toLowerCase()) ||
      client.farm.toLowerCase().includes(searchTerm.toLowerCase())
    ), [searchTerm, clients]
  );

  const handleSaveClient = (clientToSave: Omit<Client, 'id'>) => {
    onSave(clientToSave, selectedClient?.id);
    setView('list');
    setSelectedClient(null);
  };
  
  const handleEditClient = (client: Client) => {
    setSelectedClient(client);
    setView('form');
  };
  
  const handleCancelForm = () => {
    setView('list');
    setSelectedClient(null);
  };

  const handleAddNewClient = () => {
    setSelectedClient(null);
    setView('form');
  };

  if (view === 'form') {
    return <ClientForm onCancel={handleCancelForm} onSave={handleSaveClient} clientToEdit={selectedClient} />;
  }


  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Clientes</h1>
            <p className="mt-1 text-gray-600 dark:text-gray-400">Gerencie seus clientes e informações.</p>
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
                    aria-label="Pesquisar cliente"
                />
            </div>
             <button
                onClick={handleAddNewClient}
                className="flex items-center justify-center gap-2 w-auto bg-agro-text text-white px-4 py-2 rounded-lg font-semibold hover:bg-agro-text-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-agro-text-hover dark:focus:ring-offset-gray-900 transition-colors duration-300"
                aria-label="Adicionar novo cliente"
            >
                <PlusIcon />
                <span className="hidden sm:inline">Novo Cliente</span>
            </button>
        </div>
      </header>

      <div className="space-y-4">
        {filteredClients.length > 0 ? (
          filteredClients.map(client => <ClientCard key={client.id} {...client} onClick={() => handleEditClient(client)} />)
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">Nenhum cliente encontrado.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Clients;