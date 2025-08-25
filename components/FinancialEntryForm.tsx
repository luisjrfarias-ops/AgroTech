import React, { useState } from 'react';
import { FinancialEntry, FinancialEntryType, FinancialEntryStatus, DepartmentType } from '../types';
import { XMarkIcon, SaveIcon, CalendarDaysIcon } from './Icons';

interface FinancialEntryFormProps {
    onClose: () => void;
    onSave: (entry: Omit<FinancialEntry, 'id'>) => void;
    departments: DepartmentType[];
}

const FinancialEntryForm: React.FC<FinancialEntryFormProps> = ({ onClose, onSave, departments }) => {
    const getTodayDateString = () => {
        const today = new Date();
        // Adjust for timezone to get correct local date in YYYY-MM-DD format
        const offset = today.getTimezoneOffset();
        const localDate = new Date(today.getTime() - (offset*60*1000));
        return localDate.toISOString().split('T')[0];
    };

    const [type, setType] = useState<FinancialEntryType>('expense');
    const [description, setDescription] = useState('');
    const [amount, setAmount] = useState<number | ''>('');
    const [dueDate, setDueDate] = useState('2025-08-25'); // Matching image
    const [department, setDepartment] = useState('');
    const [status, setStatus] = useState<FinancialEntryStatus>('Pendente');
    const [notes, setNotes] = useState('');

    const statuses: FinancialEntryStatus[] = ['Pendente', 'Pago'];

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!description || amount === '') {
            alert('Descrição e Valor são campos obrigatórios.');
            return;
        }
        
        onSave({
            type,
            description,
            amount: Number(amount),
            dueDate: new Date(dueDate).toISOString(),
            department,
            status,
            notes,
        });
    };

    return (
        <div 
            className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4 transition-opacity"
            aria-modal="true"
            role="dialog"
            onClick={onClose}
        >
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-2xl transform transition-all" onClick={(e) => e.stopPropagation()}>
                <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                        Novo Lançamento
                    </h1>
                </div>

                <form onSubmit={handleSubmit}>
                    <div className="p-6 space-y-6">
                        {/* Tipo de Lançamento */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Tipo de Lançamento</label>
                            <div className="flex items-center gap-6">
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="radio" name="entryType" value="expense" checked={type === 'expense'} onChange={() => setType('expense')} className="form-radio h-4 w-4 text-agro-text focus:ring-agro-text" />
                                    <span className="text-gray-700 dark:text-gray-300">Despesa (A Pagar)</span>
                                </label>
                                <label className="flex items-center gap-2 cursor-pointer">
                                    <input type="radio" name="entryType" value="revenue" checked={type === 'revenue'} onChange={() => setType('revenue')} className="form-radio h-4 w-4 text-agro-text focus:ring-agro-text" />
                                    <span className="text-gray-700 dark:text-gray-300">Receita (A Receber)</span>
                                </label>
                            </div>
                        </div>

                        {/* Descrição */}
                        <div>
                            <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Descrição <span className="text-red-500">*</span></label>
                            <input type="text" id="description" value={description} onChange={(e) => setDescription(e.target.value)} required className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text" />
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Valor */}
                            <div>
                                <label htmlFor="amount" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Valor <span className="text-red-500">*</span></label>
                                <input type="number" id="amount" value={amount} onChange={(e) => setAmount(e.target.value === '' ? '' : parseFloat(e.target.value))} required step="0.01" className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text" />
                            </div>
                            {/* Vencimento */}
                            <div className="relative">
                                <label htmlFor="dueDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Vencimento <span className="text-red-500">*</span></label>
                                <input type="date" id="dueDate" value={dueDate} onChange={(e) => setDueDate(e.target.value)} required className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text" />
                                 <span className="absolute right-3 top-9 text-gray-400 pointer-events-none">
                                    <CalendarDaysIcon className="w-5 h-5"/>
                                 </span>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            {/* Departamento */}
                            <div>
                                <label htmlFor="department" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Departamento</label>
                                <select id="department" value={department} onChange={(e) => setDepartment(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text">
                                    <option value="">Selecione um departamento</option>
                                    {departments.map(d => <option key={d.id} value={d.name}>{d.name}</option>)}
                                </select>
                            </div>
                             {/* Status */}
                             <div>
                                <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                                <select id="status" value={status} onChange={(e) => setStatus(e.target.value as FinancialEntryStatus)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text">
                                     {statuses.map(s => <option key={s} value={s}>{s}</option>)}
                                </select>
                            </div>
                        </div>

                         {/* Observações */}
                        <div>
                            <label htmlFor="notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Observações</label>
                            <textarea id="notes" rows={3} value={notes} onChange={(e) => setNotes(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text"></textarea>
                        </div>
                    </div>
                    
                    <div className="flex justify-end gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 rounded-b-lg">
                        <button 
                            type="button" 
                            onClick={onClose}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600"
                        >
                            <XMarkIcon />
                            Cancelar
                        </button>
                        <button 
                            type="submit"
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-agro-text border border-transparent rounded-md shadow-sm hover:bg-agro-text-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-agro-text"
                        >
                            <SaveIcon />
                            Salvar
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default FinancialEntryForm;
