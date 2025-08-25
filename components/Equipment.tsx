import React, { useState, useMemo } from 'react';
import { SearchIcon, PlusIcon } from './Icons';
import EquipmentForm from './EquipmentForm';
import { EquipmentType, Client } from '../types';

interface EquipmentCardProps {
    brand: string;
    model: string;
    ownerName: string;
}

const EquipmentCard: React.FC<EquipmentCardProps> = ({ brand, model, ownerName }) => {
  return (
    <div className="bg-white dark:bg-gray-800 p-4 rounded-lg shadow-md border border-gray-200 dark:border-gray-700 hover:shadow-lg hover:border-agro-text dark:hover:border-agro-text transition-all duration-200">
      <h3 className="font-bold text-lg text-gray-800 dark:text-white">{brand} - {model}</h3>
      <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">
        <span>Proprietário: {ownerName}</span>
      </div>
    </div>
  );
};

interface EquipmentProps {
    equipment: EquipmentType[];
    clients: Client[];
    onSave: (equipData: Omit<EquipmentType, 'id'>, id?: number) => void;
}

const Equipment: React.FC<EquipmentProps> = ({ equipment, clients, onSave }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [view, setView] = useState<'list' | 'form'>('list');

  const equipmentWithOwners = useMemo(() => {
    return equipment.map(equip => {
        const owner = clients.find(c => c.id === equip.ownerId);
        return {
            ...equip,
            ownerName: owner ? owner.name : 'Desconhecido'
        };
    }).sort((a,b) => a.brand.localeCompare(b.brand));
  }, [equipment, clients]);


  const filteredEquipment = useMemo(() =>
    equipmentWithOwners.filter(equip =>
      equip.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
      equip.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
      equip.ownerName.toLowerCase().includes(searchTerm.toLowerCase())
    ), [searchTerm, equipmentWithOwners]
  );

  const handleSaveEquipment = (equipData: Omit<EquipmentType, 'id'>) => {
    onSave(equipData);
    setView('list');
  };

  if (view === 'form') {
    return <EquipmentForm onCancel={() => setView('list')} onSave={handleSaveEquipment} clients={clients} />;
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
            <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Equipamentos</h1>
            <p className="mt-1 text-gray-600 dark:text-gray-400">Consulte e gerencie a frota de equipamentos.</p>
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
                    aria-label="Pesquisar equipamento"
                />
            </div>
             <button
                onClick={() => setView('form')}
                className="flex items-center justify-center gap-2 w-auto bg-agro-text text-white px-4 py-2 rounded-lg font-semibold hover:bg-agro-text-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-agro-text-hover dark:focus:ring-offset-gray-900 transition-colors duration-300"
                aria-label="Adicionar novo equipamento"
            >
                <PlusIcon />
                <span className="hidden sm:inline">Novo Equipamento</span>
            </button>
        </div>
      </header>

      <div className="space-y-4">
        {filteredEquipment.length > 0 ? (
          filteredEquipment.map(equip => <EquipmentCard key={equip.id} {...equip} />)
        ) : (
          <div className="text-center py-12">
            <p className="text-gray-500 dark:text-gray-400">Nenhum equipamento encontrado.</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default Equipment;