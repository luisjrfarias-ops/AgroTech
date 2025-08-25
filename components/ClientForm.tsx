import React, { useState, useEffect } from 'react';
import { InfoIcon, CheckIcon } from './Icons';
import { Client, ClientStatus } from '../types';

interface ClientFormProps {
    onCancel: () => void;
    onSave: (client: Omit<Client, 'id'>) => void;
    clientToEdit?: Client | null;
}

const ClientForm: React.FC<ClientFormProps> = ({ onCancel, onSave, clientToEdit }) => {
    const [activeTab, setActiveTab] = useState('Dados básicos');
    
    const [formData, setFormData] = useState({
        pessoa: 'Física',
        situacao: 'Ativo' as ClientStatus,
        icms: 'Contribuinte',
        nome: '',
        cpf: '',
        rg: '',
        dataNasc: '',
        farmName: '',
        inscricaoEstadual: '',
        observacoes: '',
        whatsapp: '',
        telefone: '',
        email: '',
        cep: '',
        logradouro: '',
        numero: '',
        complemento: '',
        bairro: '',
        cidade: '',
        uf: '',
    });

    useEffect(() => {
        if (clientToEdit) {
            setFormData(prev => ({
                ...prev,
                nome: clientToEdit.name,
                cpf: clientToEdit.cpfCnpj,
                farmName: clientToEdit.farm,
                situacao: clientToEdit.status,
                pessoa: clientToEdit.cpfCnpj.length > 14 ? 'Jurídica' : 'Física',
            }));
        } else {
            // Reset form for new client
            setFormData({
                pessoa: 'Física',
                situacao: 'Ativo' as ClientStatus,
                icms: 'Contribuinte',
                nome: '',
                cpf: '',
                rg: '',
                dataNasc: '',
                farmName: '',
                inscricaoEstadual: '',
                observacoes: '',
                whatsapp: '',
                telefone: '',
                email: '',
                cep: '',
                logradouro: '',
                numero: '',
                complemento: '',
                bairro: '',
                cidade: '',
                uf: '',
            });
        }
    }, [clientToEdit]);
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave({
            name: formData.nome,
            cpfCnpj: formData.cpf,
            farm: formData.farmName,
            status: formData.situacao,
        });
    }

    const tabs = ['Dados básicos', 'Contatos', 'Endereço'];
    const ufs = [
        'AC', 'AL', 'AP', 'AM', 'BA', 'CE', 'DF', 'ES', 'GO', 'MA', 
        'MT', 'MS', 'MG', 'PA', 'PB', 'PR', 'PE', 'PI', 'RJ', 'RN', 
        'RS', 'RO', 'RR', 'SC', 'SP', 'SE', 'TO'
    ];

    return (
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h1 className="text-2xl font-bold text-gray-800 dark:text-white">
                    {clientToEdit ? `Editar Cliente: ${clientToEdit.name}` : 'Novo Cliente'}
                </h1>
            </div>

            {/* Tabs */}
            <div className="border-b border-gray-200 dark:border-gray-700">
                <nav className="-mb-px flex space-x-6 px-6" aria-label="Tabs">
                    {tabs.map(tab => (
                        <button
                            key={tab}
                            onClick={() => setActiveTab(tab)}
                            className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                                activeTab === tab
                                    ? 'border-agro-text text-agro-text'
                                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:border-gray-500'
                            }`}
                             aria-current={activeTab === tab ? 'page' : undefined}
                        >
                            {tab}
                        </button>
                    ))}
                </nav>
            </div>

            {/* Form Content */}
            <form onSubmit={handleSubmit}>
                <div className="p-6 space-y-6">
                    <h2 className="text-2xl font-semibold text-gray-800 dark:text-white">
                        {activeTab}
                    </h2>
                    
                    {/* Basic Data Fields */}
                    {activeTab === 'Dados básicos' && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                {/* Pessoa, Situação, ICMS */}
                                <div>
                                    <label htmlFor="pessoa" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Pessoa</label>
                                    <select id="pessoa" name="pessoa" value={formData.pessoa} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text">
                                        <option>Física</option>
                                        <option>Jurídica</option>
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="situacao" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Situação</label>
                                    <select id="situacao" name="situacao" value={formData.situacao} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text">
                                        <option>Ativo</option>
                                        <option>Inativo</option>
                                    </select>
                                </div>
                                <div>
                                    <label htmlFor="icms" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">ICMS</label>
                                    <select 
                                        id="icms" 
                                        name="icms" 
                                        value={formData.icms}
                                        onChange={handleInputChange}
                                        className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text">
                                        <option>Contribuinte</option>
                                        <option>Isento</option>
                                        <option>Não contrib.</option>
                                    </select>
                                </div>
                            </div>
                            
                            <div className="grid grid-cols-1 md:grid-cols-5 gap-6">
                                {/* Nome, CPF, RG, Data Nasc */}
                                <div className="md:col-span-2">
                                    <label htmlFor="nome" className="flex items-center text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                        Nome <span className="ml-1 text-gray-400"><InfoIcon /></span>
                                    </label>
                                    <input type="text" id="nome" name="nome" placeholder="Nome completo" value={formData.nome} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text" />
                                </div>
                                <div>
                                    <label htmlFor="cpf" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">CPF/CNPJ</label>
                                    <input type="text" id="cpf" name="cpf" placeholder="CPF ou CNPJ" value={formData.cpf} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text" />
                                </div>
                                <div>
                                    <label htmlFor="rg" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">RG</label>
                                    <input type="text" id="rg" name="rg" placeholder="RG" value={formData.rg} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text" />
                                </div>
                                <div>
                                    <label htmlFor="dataNasc" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Data Nasc</label>
                                    <input type="date" id="dataNasc" name="dataNasc" value={formData.dataNasc} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text" />
                                </div>
                            </div>

                            <div>
                                <label htmlFor="farmName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome da Fazenda</label>
                                <input type="text" id="farmName" name="farmName" placeholder="Nome da Fazenda" value={formData.farmName} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text" />
                            </div>

                            {formData.icms === 'Contribuinte' && (
                                <div>
                                    <label htmlFor="inscricaoEstadual" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Inscricao Estadual</label>
                                    <input type="text" id="inscricaoEstadual" name="inscricaoEstadual" placeholder="Inscricao Estadual" value={formData.inscricaoEstadual} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text" />
                                </div>
                            )}

                            <div>
                                <label htmlFor="observacoes" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Observacoes</label>
                                <textarea id="observacoes" name="observacoes" rows={4} value={formData.observacoes} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text"></textarea>
                            </div>
                        </div>
                    )}
                    
                    {activeTab === 'Contatos' && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <label htmlFor="whatsapp" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">WhatsApp</label>
                                    <input type="tel" id="whatsapp" name="whatsapp" placeholder="(XX) XXXXX-XXXX" value={formData.whatsapp} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text" />
                                </div>
                                <div>
                                    <label htmlFor="telefone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Telefone</label>
                                    <input type="tel" id="telefone" name="telefone" placeholder="(XX) XXXX-XXXX" value={formData.telefone} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text" />
                                </div>
                                <div>
                                    <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                                    <input type="email" id="email" name="email" placeholder="contato@exemplo.com" value={formData.email} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text" />
                                </div>
                            </div>
                        </div>
                    )}
                    
                    {activeTab === 'Endereço' && (
                        <div className="space-y-6">
                            <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
                                <div className="md:col-span-2">
                                    <label htmlFor="cep" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">CEP</label>
                                    <input type="text" id="cep" name="cep" placeholder="00000-000" value={formData.cep} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text" />
                                </div>
                                <div className="md:col-span-4">
                                    <label htmlFor="logradouro" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Logradouro</label>
                                    <input type="text" id="logradouro" name="logradouro" placeholder="Av. Brasil" value={formData.logradouro} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text" />
                                </div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-6 gap-6">
                                <div className="md:col-span-2">
                                    <label htmlFor="numero" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Número</label>
                                    <input type="text" id="numero" name="numero" placeholder="123" value={formData.numero} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text" />
                                </div>
                                <div className="md:col-span-4">
                                    <label htmlFor="complemento" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Complemento</label>
                                    <input type="text" id="complemento" name="complemento" placeholder="Apto 101" value={formData.complemento} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text" />
                                </div>
                            </div>
                             <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                                <div>
                                    <label htmlFor="bairro" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Bairro</label>
                                    <input type="text" id="bairro" name="bairro" placeholder="Centro" value={formData.bairro} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text" />
                                </div>
                                <div>
                                    <label htmlFor="cidade" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Cidade</label>
                                    <input type="text" id="cidade" name="cidade" placeholder="São Paulo" value={formData.cidade} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text" />
                                </div>
                                <div>
                                    <label htmlFor="uf" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">UF</label>
                                    <select id="uf" name="uf" value={formData.uf} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text dark:focus:ring-agro-text">
                                        <option value="">Selecione</option>
                                        {ufs.map(uf => <option key={uf} value={uf}>{uf}</option>)}
                                    </select>
                                </div>
                            </div>
                        </div>
                    )}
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

export default ClientForm;