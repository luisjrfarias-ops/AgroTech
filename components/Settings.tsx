import React, { useState, useEffect } from 'react';
import { CompanyInfoType, User, EletricistaType } from '../types';
import { CheckIcon, BuildingOfficeIcon, UserGroupIcon, PlusIcon, EditIcon, KeyIcon } from './Icons';
import UserForm from './UserForm';

interface SettingsProps {
    companyInfo: CompanyInfoType;
    onSave: (newInfo: CompanyInfoType) => void;
    users: User[];
    electricians: EletricistaType[];
    onSaveUser: (userData: Omit<User, 'id'>, id?: number) => void;
}

const Settings: React.FC<SettingsProps> = ({ companyInfo, onSave, users, electricians, onSaveUser }) => {
    const [formData, setFormData] = useState<CompanyInfoType>(companyInfo);
    const [isSaved, setIsSaved] = useState(false);
    const [isUserFormOpen, setIsUserFormOpen] = useState(false);
    const [editingUser, setEditingUser] = useState<User | null>(null);

    useEffect(() => {
        setFormData(companyInfo);
    }, [companyInfo]);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({...prev, [name]: value}));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onSave(formData);
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000); // Hide message after 3 seconds
    };
    
    const handleEditUser = (user: User) => {
        setEditingUser(user);
        setIsUserFormOpen(true);
    };

    const handleAddNewUser = () => {
        setEditingUser(null);
        setIsUserFormOpen(true);
    };
    
    const handleCloseForm = () => {
        setIsUserFormOpen(false);
        setEditingUser(null);
    }
    
    const handleSaveAndCloseForm = (userData: Omit<User, 'id'>) => {
        onSaveUser(userData, editingUser?.id);
        handleCloseForm();
    }


    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Configurações</h1>
                <p className="mt-1 text-gray-600 dark:text-gray-400">Gerencie as informações e acessos do sistema.</p>
            </header>

            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg">
                 <form onSubmit={handleSubmit}>
                    <div className="p-6 space-y-6">
                        <h2 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                            <BuildingOfficeIcon /> Informações da Empresa
                        </h2>
                        
                        <div className="space-y-4 max-w-2xl">
                             <div>
                                <label htmlFor="name" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nome da Empresa</label>
                                <input type="text" id="name" name="name" value={formData.name} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text" />
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                <div>
                                    <label htmlFor="cnpj" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">CNPJ</label>
                                    <input type="text" id="cnpj" name="cnpj" value={formData.cnpj} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text" />
                                </div>
                                <div>
                                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Telefone</label>
                                    <input type="text" id="phone" name="phone" value={formData.phone} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text" />
                                </div>
                            </div>
                            <div>
                                <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email</label>
                                <input type="email" id="email" name="email" value={formData.email} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text" />
                            </div>
                            <div>
                                <label htmlFor="logoUrl" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">URL do Logo</label>
                                <input type="text" id="logoUrl" name="logoUrl" value={formData.logoUrl} onChange={handleInputChange} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text" />
                            </div>
                        </div>
                    </div>
                    
                    <div className="flex justify-end items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 rounded-b-lg">
                        {isSaved && (
                            <span className="text-sm text-green-600 dark:text-green-400 transition-opacity duration-300">
                                Salvo com sucesso!
                            </span>
                        )}
                        <button 
                            type="submit"
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-agro-text border border-transparent rounded-md shadow-sm hover:bg-agro-text-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-agro-text"
                        >
                            <CheckIcon />
                            Salvar Alterações
                        </button>
                    </div>
                </form>
            </div>

             {/* Access Management Section */}
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg">
                <header className="p-6 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
                    <h2 className="text-lg font-semibold text-gray-800 dark:text-white flex items-center gap-2">
                        <UserGroupIcon /> Gerenciamento de Acesso e Permissões
                    </h2>
                    <button onClick={handleAddNewUser} className="flex items-center gap-2 px-3 py-1.5 text-sm font-medium text-white bg-agro-text rounded-md shadow-sm hover:bg-agro-text-hover">
                        <PlusIcon /> Novo Usuário
                    </button>
                </header>
                <div className="p-6">
                    {users.length > 0 ? (
                        <ul className="divide-y divide-gray-200 dark:divide-gray-700">
                            {users.map(user => {
                                const linkedElectrician = user.electricianId ? electricians.find(e => e.id === user.electricianId)?.name : 'N/A';
                                return (
                                    <li key={user.id} className="py-3 flex items-center justify-between">
                                        <div>
                                            <p className="font-medium text-gray-900 dark:text-white">{user.username}</p>
                                            <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                                                <span className="flex items-center gap-1 capitalize"><KeyIcon /> {user.role}</span>
                                                {user.role === 'eletricista' && <span>| Vinculado a: {linkedElectrician}</span>}
                                            </div>
                                        </div>
                                        <button onClick={() => handleEditUser(user)} className="p-2 text-gray-500 rounded-md hover:bg-gray-100 dark:hover:bg-gray-700">
                                            <EditIcon />
                                        </button>
                                    </li>
                                )
                            })}
                        </ul>
                    ) : (
                        <p className="text-center text-gray-500 dark:text-gray-400">Nenhum usuário cadastrado.</p>
                    )}
                </div>
            </div>

            {isUserFormOpen && (
                <UserForm 
                    onClose={handleCloseForm}
                    onSave={handleSaveAndCloseForm}
                    userToEdit={editingUser}
                    electricians={electricians}
                />
            )}
        </div>
    );
};

export default Settings;
