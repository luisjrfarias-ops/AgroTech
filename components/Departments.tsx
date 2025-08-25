import React, { useState } from 'react';
import { DepartmentType } from '../types';
import { PlusIcon, BuildingOfficeIcon } from './Icons';

interface DepartmentsProps {
    departments: DepartmentType[];
    onSave: (name: string) => void;
}

const Departments: React.FC<DepartmentsProps> = ({ departments, onSave }) => {
    const [newDepartmentName, setNewDepartmentName] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (newDepartmentName.trim()) {
            onSave(newDepartmentName.trim());
            setNewDepartmentName('');
        }
    };

    return (
        <div className="space-y-6">
            <header>
                <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Departamentos</h1>
                <p className="mt-1 text-gray-600 dark:text-gray-400">Gerencie os departamentos da sua empresa.</p>
            </header>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Form to add new department */}
                <div className="lg:col-span-1">
                     <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 border border-gray-200 dark:border-gray-700">
                        <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">Adicionar Novo Departamento</h2>
                        <form onSubmit={handleSubmit} className="space-y-4">
                            <div>
                                <label htmlFor="department-name" className="sr-only">Nome do departamento</label>
                                <input
                                    id="department-name"
                                    type="text"
                                    value={newDepartmentName}
                                    onChange={(e) => setNewDepartmentName(e.target.value)}
                                    placeholder="Ex: Financeiro"
                                    className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-800 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text"
                                />
                            </div>
                            <button
                                type="submit"
                                className="w-full flex items-center justify-center gap-2 bg-agro-text text-white px-4 py-2 rounded-lg font-semibold hover:bg-agro-text-hover focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-agro-text-hover dark:focus:ring-offset-gray-900 transition-colors duration-300"
                            >
                                <PlusIcon />
                                Adicionar
                            </button>
                        </form>
                    </div>
                </div>

                {/* List of existing departments */}
                <div className="lg:col-span-2">
                    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md border border-gray-200 dark:border-gray-700">
                        <h2 className="text-lg font-semibold text-gray-800 dark:text-white p-6 border-b border-gray-200 dark:border-gray-700">Departamentos Cadastrados</h2>
                        <div className="divide-y divide-gray-200 dark:divide-gray-700">
                            {departments.length > 0 ? (
                                departments.map(dep => (
                                    <div key={dep.id} className="p-4 flex items-center gap-3">
                                        <BuildingOfficeIcon />
                                        <span className="text-gray-700 dark:text-gray-300">{dep.name}</span>
                                    </div>
                                ))
                            ) : (
                                <p className="p-6 text-center text-gray-500 dark:text-gray-400">Nenhum departamento cadastrado.</p>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Departments;
