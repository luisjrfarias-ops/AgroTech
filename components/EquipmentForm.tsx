import React, { useState } from 'react';
import { CheckIcon, WrenchScrewdriverIcon, Cog6ToothIcon } from './Icons';
import { Client, EquipmentType } from '../types';

interface EquipmentFormProps {
    onCancel: () => void;
    onSave: (equipData: Omit<EquipmentType, 'id'>) => void;
    clients: Client[];
}

const equipmentTypes = [
    'Arado', 'Caminhão', 'Colheitadeira', 'Cultivador', 'Grade',
    'Implemento', 'Outros', 'Plantadeira', 'Pulverizador', 'Trator', 'Veículo'
].sort();


const EquipmentForm: React.FC<EquipmentFormProps> = ({ onCancel, onSave, clients }) => {
    const [equipmentType, setEquipmentType] = useState('');
    const [ownerId, setOwnerId] = useState<number | ''>('');
    const [brand, setBrand] = useState('');
    const [model, setModel] = useState('');

    const isVehicle = equipmentType === 'Caminhão' || equipmentType === 'Veículo';
    
    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (typeof ownerId === 'number' && brand && model) {
            onSave({ ownerId, brand, model });
        } else {
            alert('Por favor, preencha todos os campos obrigatórios.');
        }
    }

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                    Novo Equipamento
                </h1>
            </div>

            <form onSubmit={handleSubmit}>
                <div className="p-6 space-y-8">
                    {/* Dados Básicos */}
                    <section className="space-y-4">
                        <h2 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                            <WrenchScrewdriverIcon /> Dados Básicos
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="owner" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cliente Proprietário <span className="text-red-500">*</span></label>
                                <select 
                                    id="owner" 
                                    name="owner" 
                                    required 
                                    value={ownerId} 
                                    onChange={(e) => setOwnerId(Number(e.target.value))}
                                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text"
                                >
                                    <option value="">Selecione o cliente</option>
                                    {clients.map(client => (
                                        <option key={client.id} value={client.id}>{client.name}</option>
                                    ))}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="type" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tipo de Equipamento <span className="text-red-500">*</span></label>
                                <select 
                                    id="type" 
                                    name="type" 
                                    required 
                                    value={equipmentType} 
                                    onChange={(e) => setEquipmentType(e.target.value)}
                                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text"
                                >
                                    <option value="">Selecione o tipo</option>
                                    {equipmentTypes.map(type => <option key={type} value={type}>{type}</option>)}
                                </select>
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            <div>
                                <label htmlFor="brand" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Marca <span className="text-red-500">*</span></label>
                                <input type="text" id="brand" name="brand" required value={brand} onChange={(e) => setBrand(e.target.value)} placeholder="Ex: John Deere, Case, etc." className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text" />
                            </div>
                            <div>
                                <label htmlFor="model" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Modelo <span className="text-red-500">*</span></label>
                                <input type="text" id="model" name="model" required value={model} onChange={(e) => setModel(e.target.value)} placeholder="Ex: 6110D, MX240, etc." className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text" />
                            </div>
                            <div>
                                <label htmlFor="fleet" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">{isVehicle ? 'Placa' : 'Frota'}</label>
                                <input 
                                    type="text" 
                                    id="fleet" 
                                    name="fleet" 
                                    placeholder={isVehicle ? 'Ex: ABC1D23' : 'Ex: F-101'} 
                                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text" 
                                />
                            </div>
                        </div>
                    </section>

                    {/* Identificação */}
                    <section className="space-y-4">
                        <h2 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                           <Cog6ToothIcon /> Identificação
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2">
                             <div>
                                <label htmlFor="chassi" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Chassi</label>
                                <input type="text" id="chassi" name="chassi" placeholder="Número do chassi" className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text" />
                            </div>
                        </div>
                    </section>
                </div>
                
                {/* Form Footer */}
                <div className="flex justify-end gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 rounded-b-lg">
                    <button 
                        type="button" 
                        onClick={onCancel}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600"
                    >
                        Cancelar
                    </button>
                    <button 
                        type="submit"
                        className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-agro-text border border-transparent rounded-md shadow-sm hover:bg-agro-text-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-agro-text"
                    >
                        <CheckIcon />
                        Salvar
                    </button>
                </div>
            </form>
        </div>
    );
}

export default EquipmentForm;