import React, { useState, useEffect } from 'react';
import { EletricistaType, EletricistaStatus } from '../types';
import { UserCircleIcon, PhoneIcon, CurrencyDollarIcon, XMarkIcon, SaveIcon } from './Icons';

interface EletricistaFormProps {
    onCancel: () => void;
    onSave: (eletricista: Omit<EletricistaType, 'id'>) => void;
    eletricistaToEdit?: EletricistaType | null;
}

const EletricistaForm: React.FC<EletricistaFormProps> = ({ onCancel, onSave, eletricistaToEdit }) => {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [email, setEmail] = useState('');
    const [status, setStatus] = useState<EletricistaStatus>('Disponível');
    const [pixKey, setPixKey] = useState('');
    const [notes, setNotes] = useState('');
    const [commissionServices, setCommissionServices] = useState(0);
    const [commissionParts, setCommissionParts] = useState(0);
    const [commissionTravel, setCommissionTravel] = useState(0);

    useEffect(() => {
        if (eletricistaToEdit) {
            setName(eletricistaToEdit.name);
            setPhone(eletricistaToEdit.phone);
            setEmail(eletricistaToEdit.email || '');
            setStatus(eletricistaToEdit.status);
            setPixKey(eletricistaToEdit.pixKey || '');
            setNotes(eletricistaToEdit.notes || '');
            setCommissionServices(eletricistaToEdit.commissionServices || 0);
            setCommissionParts(eletricistaToEdit.commissionParts || 0);
            setCommissionTravel(eletricistaToEdit.commissionTravel || 0);
        } else {
            // Reset fields for new entry
            setName('');
            setPhone('');
            setEmail('');
            setStatus('Disponível');
            setPixKey('');
            setNotes('');
            setCommissionServices(0);
            setCommissionParts(0);
            setCommissionTravel(0);
        }
    }, [eletricistaToEdit]);

    const statusOptions: EletricistaStatus[] = ['Disponível', 'Indisponível', 'Férias'];

    const handlePhoneChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const rawValue = e.target.value.replace(/\D/g, '');
        const value = rawValue.slice(0, 11);
        let maskedValue = '';
    
        if (value.length > 10) { // Cellphone
            maskedValue = value.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
        } else if (value.length > 6) { // Landline part 2
            maskedValue = value.replace(/(\d{2})(\d{4})(\d{1,4})/, '($1) $2-$3');
        } else if (value.length > 2) { // Landline part 1
            maskedValue = value.replace(/(\d{2})(\d{1,4})/, '($1) $2');
        } else if (value.length > 0) {
            maskedValue = `(${value}`;
        } else {
            maskedValue = '';
        }
        setPhone(maskedValue);
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!name || !phone) {
            alert('Nome Completo e Telefone são obrigatórios.');
            return;
        }
        onSave({ name, phone, email, status, pixKey, notes, commissionServices, commissionParts, commissionTravel });
    };

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <form onSubmit={handleSubmit}>
                <div className="p-6 space-y-8">
                    <div className="flex items-center gap-3">
                        <UserCircleIcon />
                        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                            {eletricistaToEdit ? `Editar Eletricista: ${eletricistaToEdit.name}` : 'Novo Eletricista'}
                        </h1>
                    </div>

                    {/* Informações de Contato */}
                    <section className="space-y-4">
                        <h2 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                            <PhoneIcon /> Informações de Contato
                        </h2>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div>
                                <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome Completo <span className="text-red-500">*</span></label>
                                <input type="text" id="name" value={name} onChange={e => setName(e.target.value)} required className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary" />
                            </div>
                            <div>
                                <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Telefone <span className="text-red-500">*</span></label>
                                <input 
                                    type="tel" 
                                    id="phone" 
                                    value={phone} 
                                    onChange={handlePhoneChange} 
                                    required 
                                    maxLength={15}
                                    placeholder="(XX) XXXXX-XXXX"
                                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary" />
                            </div>
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                             <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                                <input type="email" id="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary" />
                            </div>
                            <div>
                                <label htmlFor="status" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Status</label>
                                <select id="status" value={status} onChange={e => setStatus(e.target.value as EletricistaStatus)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary">
                                    {statusOptions.map(opt => <option key={opt} value={opt}>{opt}</option>)}
                                </select>
                            </div>
                        </div>
                    </section>

                    {/* Regras de Comissão */}
                    <section className="space-y-4">
                        <h2 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                            <CurrencyDollarIcon className="w-6 h-6" /> Regras de Comissão
                        </h2>
                        <div>
                            <label htmlFor="pixKey" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Chave PIX</label>
                            <input type="text" id="pixKey" value={pixKey} onChange={e => setPixKey(e.target.value)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary" />
                        </div>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                           <div>
                                <label htmlFor="commissionServices" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Comissão Serviços (%)</label>
                                <input type="number" id="commissionServices" value={commissionServices} onChange={e => setCommissionServices(Number(e.target.value))} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary" />
                            </div>
                            <div>
                                <label htmlFor="commissionParts" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Comissão Peças (%)</label>
                                <input type="number" id="commissionParts" value={commissionParts} onChange={e => setCommissionParts(Number(e.target.value))} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary" />
                            </div>
                            <div>
                                <label htmlFor="commissionTravel" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Comissão Deslocamento (%)</label>
                                <input type="number" id="commissionTravel" value={commissionTravel} onChange={e => setCommissionTravel(Number(e.target.value))} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary" />
                            </div>
                        </div>
                    </section>
                    
                    {/* Observações */}
                    <section>
                         <div>
                            <label htmlFor="notes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Observações</label>
                            <textarea id="notes" value={notes} onChange={e => setNotes(e.target.value)} rows={4} placeholder="Informações adicionais sobre o eletricista..." className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-primary"></textarea>
                        </div>
                    </section>
                </div>
                
                <footer className="flex justify-end gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 rounded-b-lg">
                    <button type="button" onClick={onCancel} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600">
                        <XMarkIcon />
                        Cancelar
                    </button>
                    <button type="submit" className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-agro-text border border-transparent rounded-md shadow-sm hover:bg-agro-text-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-agro-text">
                        <SaveIcon />
                        {eletricistaToEdit ? 'Salvar Alterações' : 'Salvar Eletricista'}
                    </button>
                </footer>
            </form>
        </div>
    );
}

export default EletricistaForm;