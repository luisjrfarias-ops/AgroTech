
import React from 'react';
import { 
  WrenchIcon, 
  DashboardIcon, 
  ClientsIcon, 
  EquipmentIcon, 
  ServiceOrderIcon, 
  FinanceIcon, 
  ElectricianIcon, 
  ReportsIcon, 
  BuildingOfficeIcon,
  SettingsIcon, 
  LogoutIcon 
} from './Icons';
import { User } from '../types';

interface SidebarProps {
  onLogout: () => void;
  activeItem: string;
  setActiveItem: (item: string) => void;
  currentUser: User;
}

const allNavItems = [
  { name: 'Dashboard', icon: <DashboardIcon /> },
  { name: 'Clientes', icon: <ClientsIcon /> },
  { name: 'Equipamentos', icon: <EquipmentIcon /> },
  { name: 'Ordens de Serviço', icon: <ServiceOrderIcon /> },
  { name: 'Financeiro', icon: <FinanceIcon /> },
  { name: 'Eletricistas', icon: <ElectricianIcon /> },
  { name: 'Relatórios', icon: <ReportsIcon /> },
  { name: 'Departamentos', icon: <BuildingOfficeIcon /> },
  { name: 'Configurações', icon: <SettingsIcon /> },
];

const electricianAllowedPages = ['Dashboard', 'Ordens de Serviço', 'Eletricistas'];

const Sidebar: React.FC<SidebarProps> = ({ onLogout, activeItem, setActiveItem, currentUser }) => {

  const navItems = currentUser.role === 'eletricista'
    ? allNavItems.filter(item => electricianAllowedPages.includes(item.name))
    : allNavItems;

  const getInitials = (name: string) => {
      if (!name) return '?';
      const parts = name.split(' ');
      if (parts.length > 1) {
          return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
      }
      return name.substring(0, 2).toUpperCase();
  }

  return (
    <aside className="w-64 bg-white dark:bg-gray-800 flex flex-col shadow-lg border-r border-gray-200 dark:border-gray-700">
      <div className="flex items-center gap-4 p-4 border-b border-gray-200 dark:border-gray-700">
        <WrenchIcon />
        <div>
          <h1 className="text-xl font-bold text-gray-800 dark:text-white">AgroTech CRM</h1>
          <p className="text-sm text-agro-text font-semibold">Painel Administrativo</p>
        </div>
      </div>

      <nav className="flex-1 p-4 space-y-2">
        <h2 className="px-2 text-xs font-bold tracking-wider text-gray-500 dark:text-gray-400 uppercase">Navegação</h2>
        <ul className="space-y-1">
          {navItems.map((item) => (
            <li key={item.name}>
              <a
                href="#"
                onClick={(e) => {
                  e.preventDefault();
                  setActiveItem(item.name);
                }}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-lg transition-colors duration-200 ${
                  activeItem === item.name
                    ? 'bg-agro-green-light text-agro-text font-bold'
                    : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
              >
                {item.icon}
                <span>{item.name}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="p-4 space-y-4 border-t border-gray-200 dark:border-gray-700">
         <div className="flex items-center gap-3 p-3 rounded-lg bg-agro-green-light dark:bg-gray-700/50">
           <div className="w-10 h-10 rounded-full bg-agro-green flex items-center justify-center text-white font-bold text-lg">
             {getInitials(currentUser.username)}
           </div>
           <div>
             <p className="font-bold text-gray-800 dark:text-white capitalize">{currentUser.username.replace('.', ' ')}</p>
             <p className="text-sm text-agro-text capitalize">{currentUser.role}</p>
           </div>
         </div>
        
        <button
          onClick={onLogout}
          className="w-full flex items-center justify-center gap-3 px-4 py-2.5 rounded-lg border border-red-200 text-red-500 font-semibold hover:bg-red-50 dark:border-red-800 dark:text-red-400 dark:hover:bg-red-900/20 transition-colors duration-200"
        >
          <LogoutIcon />
          <span>Sair</span>
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
