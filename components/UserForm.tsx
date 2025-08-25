import React, { useState, useEffect } from 'react';
import { User, UserRole, EletricistaType } from '../types';
import { XMarkIcon, SaveIcon } from './Icons';

interface UserFormProps {
    onClose: () => void;
    onSave: (user: Omit<User, 'id'>) => void;
    userToEdit: User | null;
    electricians: EletricistaType[];
}

const UserForm: React.FC<UserFormProps> = ({ onClose, onSave, userToEdit, electricians }) => {
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const [role, setRole] = useState<UserRole>('eletricista');
    const [electricianId, setElectricianId] = useState<number | ''>('');

    useEffect(() => {
        if (userToEdit) {
            setUsername(userToEdit.username);
            setRole(userToEdit.role);
            setElectricianId(userToEdit.electricianId || '');
            // Password is not pre-filled for security
        }
    }, [userToEdit]);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!username) {
            alert('O nome de usuário é obrigatório.');
            return;
        }
        if (!userToEdit && !password) {
             alert('A senha é obrigatória para novos usuários.');
            return;
        }
        if (role === 'eletricista' && !electricianId) {
            alert('É necessário vincular um eletricista para este nível de acesso.');
            return;
        }

        const userData: Omit<User, 'id' | 'password'> & { password?: string } = {
            username,
            role,
            electricianId: role === 'eletricista' ? Number(electricianId) : undefined,
        };

        if (password) {
            userData.password = password;
        }

        onSave(userData);
    };

    const roles: { value: UserRole, label: string }[] = [
        { value: 'admin', label: 'Admin' },
        { value: 'supervisor', label: 'Supervisor' },
        { value: 'eletricista', label: 'Eletricista' },
    ];

    return (
        <div className="fixed inset-0 bg-gray-900 bg-opacity-75 flex items-center justify-center z-50 p-4" onClick={onClose}>
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl w-full max-w-lg" onClick={e => e.stopPropagation()}>
                <header className="p-4 flex justify-between items-center border-b border-gray-200 dark:border-gray-700">
                    <h2 className="text-xl font-semibold text-gray-800 dark:text-white">
                        {userToEdit ? 'Editar Usuário' : 'Novo Usuário'}
                    </h2>
                    <button onClick={onClose} className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300">
                        <XMarkIcon className="w-6 h-6" />
                    </button>
                </header>
                <form onSubmit={handleSubmit}>
                    <main className="p-6 space-y-4">
                        <div>
                            <label htmlFor="username" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Login (Usuário)</label>
                            <input type="text" id="username" value={username} onChange={e => setUsername(e.target.value)} required className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text"/>
                        </div>
                         <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                                Senha {userToEdit && <span className="text-xs">(deixe em branco para não alterar)</span>}
                            </label>
                            <input type="password" id="password" value={password} onChange={e => setPassword(e.target.value)} required={!userToEdit} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text"/>
                        </div>
                         <div>
                            <label htmlFor="role" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Nível de Acesso</label>
                            <select id="role" value={role} onChange={e => setRole(e.target.value as UserRole)} className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text">
                                {roles.map(r => <option key={r.value} value={r.value}>{r.label}</option>)}
                            </select>
                        </div>
                        {role === 'eletricista' && (
                            <div>
                                <label htmlFor="electricianId" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Vincular ao Eletricista</label>
                                <select id="electricianId" value={electricianId} onChange={e => setElectricianId(Number(e.target.value))} required className="w-full p-2 border border-gray-300 dark:border-gray-600 rounded-md bg-white dark:bg-gray-700 text-gray-800 dark:text-white focus:outline-none focus:ring-2 focus:ring-agro-text">
                                    <option value="">Selecione um eletricista</option>
                                    {electricians.map(e => <option key={e.id} value={e.id}>{e.name}</option>)}
                                </select>
                            </div>
                        )}
                    </main>
                    <footer className="flex justify-end gap-4 p-4 bg-gray-50 dark:bg-gray-800/50 border-t border-gray-200 dark:border-gray-700 rounded-b-lg">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600">
                            Cancelar
                        </button>
                        <button type="submit" className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-agro-text rounded-md hover:bg-agro-text-hover">
                            <SaveIcon />
                            Salvar
                        </button>
                    </footer>
                </form>
            </div>
        </div>
    );
};

export default UserForm;
