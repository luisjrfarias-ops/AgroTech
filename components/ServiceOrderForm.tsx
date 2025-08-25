
import React, { useState, useMemo, useEffect } from 'react';
import { CheckIcon, WrenchScrewdriverIcon, CubeIcon, TrashIcon, InfoIcon } from './Icons';
import { Item, ItemType, ServiceOrderType, Client, EquipmentType, EletricistaType, DepartmentType, User } from '../types';

interface ServiceOrderFormProps {
    onCancel: () => void;
    onSave: (order: ServiceOrderType) => void;
    orderToEdit?: ServiceOrderType | null;
    clients: Client[];
    equipment: EquipmentType[];
    electricians: EletricistaType[];
    departments: DepartmentType[];
    currentUser: User;
}

const serviceStatuses: ServiceOrderType['status'][] = ["Aberta", "Em andamento", "Concluída", "Cancelada"];

const ServiceOrderForm: React.FC<ServiceOrderFormProps> = ({ onCancel, onSave, orderToEdit, clients, equipment, electricians, departments, currentUser }) => {
    
    const getTodayDateString = () => new Date().toISOString().split('T')[0];

    const formatDateForInput = (dateString: string) => {
        if (!dateString) return getTodayDateString();
        return dateString.split('T')[0];
    };
    
    const [formData, setFormData] = useState<Omit<ServiceOrderType, 'id' | 'osNumber'>>({
        date: new Date().toISOString(),
        clientName: '',
        equipment: '',
        farm: 'Fazenda Exemplo', 
        status: 'Aberta',
        reportedProblem: '',
        serviceDescription: '',
        items: [],
        chassi: '',
        fleet: '',
        hours: '',
    });
    const [nextId, setNextId] = useState(1);

    const isEditing = useMemo(() => !!orderToEdit, [orderToEdit]);
    const isElectrician = currentUser.role === 'eletricista';

    useEffect(() => {
        if (isEditing && orderToEdit) {
            setFormData({
                date: orderToEdit.date,
                clientName: orderToEdit.clientName,
                equipment: orderToEdit.equipment,
                farm: orderToEdit.farm,
                status: orderToEdit.status,
                reportedProblem: orderToEdit.reportedProblem,
                serviceDescription: orderToEdit.serviceDescription,
                items: orderToEdit.items,
                chassi: orderToEdit.chassi || '',
                fleet: orderToEdit.fleet || '',
                hours: orderToEdit.hours || '',
                creatorId: orderToEdit.creatorId,
            });
            setNextId((orderToEdit.items.length > 0 ? Math.max(...orderToEdit.items.map(i => i.id)) : 0) + 1);
        } else {
            setFormData(prev => ({...prev, date: getTodayDateString()}));
        }
    }, [isEditing, orderToEdit]);

    const handleInputChange = (field: keyof Omit<ServiceOrderType, 'id' | 'osNumber' | 'items'>, value: string) => {
        setFormData(prev => ({ ...prev, [field]: value }));
    };
    
    const handleDateChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const date = new Date(e.target.value);
        setFormData(prev => ({...prev, date: date.toISOString()}));
    }

    const handleAddItem = (type: ItemType) => {
        const newItem: Item = {
            id: nextId, type, quantity: 1, description: '', func: '1 - L', department: '', value: 0,
        };
        setFormData(prev => ({ ...prev, items: [...prev.items, newItem] }));
        setNextId(nextId + 1);
    };

    const handleRemoveItem = (id: number) => {
        setFormData(prev => ({ ...prev, items: prev.items.filter(item => item.id !== id) }));
    };

    const handleItemChange = (id: number, field: keyof Omit<Item, 'id' | 'type'>, newValue: string | number | undefined) => {
        setFormData(prev => ({
            ...prev,
            items: prev.items.map(item => item.id === id ? { ...item, [field]: newValue } : item)
        }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        const finalOrder: ServiceOrderType = {
            id: orderToEdit?.id || Date.now(),
            osNumber: orderToEdit?.osNumber || 0,
            ...formData,
            creatorId: orderToEdit?.creatorId || currentUser.id,
        };
        onSave(finalOrder);
    };
    
    const formatCurrency = (value: number) => {
        return value.toLocaleString('pt-BR', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    };

    const totals = useMemo(() => {
        const servicesTotal = formData.items
            .filter(item => item.type === 'service')
            .reduce((acc, item) => acc + (item.quantity * item.value), 0);
        const productsTotal = formData.items
            .filter(item => item.type === 'product')
            .reduce((acc, item) => acc + (item.quantity * item.value), 0);
        return {
            services: servicesTotal,
            products: productsTotal,
            grandTotal: servicesTotal + productsTotal,
        };
    }, [formData.items]);

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                    {isEditing ? 'Editar Ordem de Serviço' : 'Nova Ordem de Serviço'}
                </h1>
                {isEditing && (
                    <span className="font-mono text-lg text-gray-500 dark:text-gray-400">
                        OS Nº {orderToEdit?.osNumber}
                    </span>
                )}
            </div>

            <form onSubmit={handleSubmit}>
                <div className="p-6 space-y-6">
                     <section className="space-y-4">
                        <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700 pb-2">Informações Gerais</h2>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                             <div className="md:col-span-1">
                                <label htmlFor="date" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Data</label>
                                <input type="date" id="date" name="date" value={formatDateForInput(formData.date)} onChange={handleDateChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text" />
                            </div>
                             <div className="md:col-span-2">
                                <label htmlFor="client" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cliente <span className="text-red-500">*</span></label>
                                <select id="client" name="clientName" required value={formData.clientName} onChange={e => handleInputChange('clientName', e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text">
                                    <option value="">Selecione um cliente</option>
                                    {clients.map(c => <option key={c.id} value={c.name}>{c.name}</option>)}
                                </select>
                            </div>
                             <div className="md:col-span-1">
                                <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                                <select id="status" name="status" value={formData.status} onChange={e => handleInputChange('status', e.target.value as ServiceOrderType['status'])} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text">
                                    {serviceStatuses.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                        </div>
                         <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                            <div className="md:col-span-2">
                                <label htmlFor="equipment" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Equipamento <span className="text-red-500">*</span></label>
                                <select id="equipment" name="equipment" required value={formData.equipment} onChange={e => handleInputChange('equipment', e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text">
                                    <option value="">Selecione um equipamento</option>
                                    {equipment.map(e => <option key={e.id} value={`${e.brand} ${e.model}`}>{`${e.brand} ${e.model}`}</option>)}
                                </select>
                            </div>
                            <div>
                                <label htmlFor="chassi" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Chassi</label>
                                <input type="text" id="chassi" name="chassi" value={formData.chassi} onChange={e => handleInputChange('chassi', e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text" />
                            </div>
                             <div>
                                <label htmlFor="hours" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Horas</label>
                                <input type="text" id="hours" name="hours" value={formData.hours} onChange={e => handleInputChange('hours', e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text" />
                            </div>
                        </div>
                    </section>
                     <section className="space-y-4">
                        <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700 pb-2">Detalhes do Serviço</h2>
                         <div>
                            <label htmlFor="reportedProblem" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Problema Relatado</label>
                            <textarea id="reportedProblem" name="reportedProblem" rows={3} value={formData.reportedProblem} onChange={e => handleInputChange('reportedProblem', e.target.value)} placeholder="Descreva o problema relatado pelo cliente..." className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text"></textarea>
                        </div>
                        <div>
                            <label htmlFor="serviceDescription" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descrição do Serviço Realizado</label>
                            <textarea id="serviceDescription" name="serviceDescription" rows={3} value={formData.serviceDescription} onChange={e => handleInputChange('serviceDescription', e.target.value)} placeholder="Descreva o serviço que foi realizado..." className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text"></textarea>
                        </div>
                    </section>

                    <section className="space-y-4">
                        <h2 className="text-lg font-semibold text-gray-700 dark:text-gray-300 border-b border-gray-200 dark:border-gray-700 pb-2">Produtos e Serviços</h2>
                        <div className="flex gap-4">
                            <button type="button" onClick={() => handleAddItem('product')} className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-blue-500 border border-transparent rounded-md shadow-sm hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                                Adicionar Produto
                            </button>
                            <button type="button" onClick={() => handleAddItem('service')} className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-green-500 border border-transparent rounded-md shadow-sm hover:bg-green-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500">
                                Adicionar Serviço
                            </button>
                        </div>

                        <div className="hidden sm:grid grid-cols-12 gap-x-4 px-2 py-2 text-sm font-medium text-gray-500 dark:text-gray-400">
                            <div className="col-span-1"></div>
                            <div className="col-span-1 text-center">Quant</div>
                            <div className="col-span-4">Descricao</div>
                            <div className="col-span-2">Eletricista</div>
                            <div className="col-span-2">Departamento</div>
                            {!isElectrician && <div className="col-span-1 text-right">Valor</div>}
                            {!isElectrician && <div className="col-span-1 text-right">Total</div>}
                        </div>
                        
                        <div className="space-y-2">
                            {formData.items.map(item => (
                                <div key={item.id} className="grid grid-cols-1 sm:grid-cols-12 gap-x-2 sm:gap-x-4 items-center p-2 rounded-md bg-gray-50 dark:bg-gray-800/50">
                                    <div className="col-span-full sm:col-span-1 flex items-center gap-2">
                                        <span className="text-gray-600 dark:text-gray-300">
                                            {item.type === 'service' ? <WrenchScrewdriverIcon /> : <CubeIcon />}
                                        </span>
                                        <button type="button" onClick={() => handleRemoveItem(item.id)} className="p-1 rounded-md bg-red-100 text-red-600 hover:bg-red-200 dark:bg-red-900/50 dark:text-red-400 dark:hover:bg-red-900">
                                            <TrashIcon />
                                        </button>
                                    </div>
                                    <div className="col-span-2 sm:col-span-1">
                                        <input type="number" value={item.quantity} onChange={(e) => handleItemChange(item.id, 'quantity', parseInt(e.target.value) || 0)} className="w-full p-1 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-center" />
                                    </div>
                                    <div className="col-span-10 sm:col-span-4">
                                        <input type="text" value={item.description} onChange={(e) => handleItemChange(item.id, 'description', e.target.value)} className="w-full p-1 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700" />
                                    </div>
                                    <div className="col-span-5 sm:col-span-2">
                                        {item.type === 'service' ? (
                                            <select 
                                                value={item.electricianId || ''} 
                                                onChange={(e) => handleItemChange(item.id, 'electricianId', e.target.value ? parseInt(e.target.value) : undefined)} 
                                                className="w-full p-1 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-sm"
                                            >
                                                <option value="">Selecione</option>
                                                {electricians.map(e => (
                                                    <option key={e.id} value={e.id}>{e.name.split(' ')[0]}</option>
                                                ))}
                                            </select>
                                        ) : <div />}
                                    </div>
                                    <div className="col-span-4 sm:col-span-2">
                                        <select 
                                            value={item.department || ''} 
                                            onChange={(e) => handleItemChange(item.id, 'department', e.target.value)}
                                            className="w-full p-1 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-sm"
                                        >
                                            <option value="">Selecione</option>
                                            {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                                        </select>
                                    </div>
                                    {!isElectrician && (
                                        <>
                                            <div className="col-span-4 sm:col-span-1">
                                                <input type="number" step="0.01" value={item.value} onChange={(e) => handleItemChange(item.id, 'value', parseFloat(e.target.value) || 0)} className="w-full p-1 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-right" />
                                            </div>
                                            <div className="col-span-12 sm:col-span-1 text-right p-1.5 font-semibold text-gray-800 dark:text-gray-200">
                                                <span>{formatCurrency(item.quantity * item.value)}</span>
                                            </div>
                                        </>
                                    )}
                                </div>
                            ))}
                        </div>
                        
                       {!isElectrician && (
                            <div className="flex justify-end pt-4 mt-4 border-t border-gray-200 dark:border-gray-700">
                                <div className="w-full max-w-xs space-y-2 text-gray-700 dark:text-gray-300">
                                    <div className="flex justify-between">
                                        <span>Servicos</span>
                                        <span>{formatCurrency(totals.services)}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span>Produtos</span>
                                        <span>{formatCurrency(totals.products)}</span>
                                    </div>
                                    <div className="flex justify-between font-bold text-lg text-gray-800 dark:text-white pt-1 border-t border-gray-300 dark:border-gray-600">
                                        <span>Total</span>
                                        <span>{formatCurrency(totals.grandTotal)}</span>
                                    </div>
                                </div>
                            </div>
                        )}
                    </section>
                </div>
                
                <div className="flex justify-end gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 rounded-b-lg">
                    <button type="button" onClick={onCancel} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600">
                        Cancelar
                    </button>
                    <button type="submit" className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-agro-text border border-transparent rounded-md shadow-sm hover:bg-agro-text-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-agro-text">
                        <CheckIcon />
                        Salvar
                    </button>
                </div>
            </form>
        </div>
    );
}

export default ServiceOrderForm;