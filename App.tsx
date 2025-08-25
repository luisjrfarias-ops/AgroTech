
import React, { useState } from 'react';
import Login from './components/Login';
import Home from './components/Home';
import { CompanyInfoType, Client, ServiceOrderType, EletricistaType, EquipmentType, FinancialEntry, DepartmentType, User } from './types';

// Mock Data Centralizado
const initialClientsData: Client[] = [
  { id: 1, name: 'João da Silva', cpfCnpj: '123.456.789-00', farm: 'Fazenda Boa Esperança', status: 'Ativo' },
  { id: 2, name: 'Maria Oliveira', cpfCnpj: '987.654.321-11', farm: 'Sítio Recanto Verde', status: 'Ativo' },
  { id: 3, name: 'Agropecuária Souza Ltda', cpfCnpj: '12.345.678/0001-99', farm: 'Fazenda Santa Clara', status: 'Inativo' },
  { id: 4, name: 'Pedro Martins', cpfCnpj: '111.222.333-44', farm: 'Chácara do Sol', status: 'Ativo' },
  { id: 5, name: 'Fazendas Reunidas S.A.', cpfCnpj: '99.888.777/0001-00', farm: 'Unidade Matriz', status: 'Ativo' },
  { id: 6, name: 'CASSIANO DAMIANI', cpfCnpj: '222.333.444-55', farm: 'Fazenda Damiani', status: 'Ativo' },
];

const initialEquipmentData: EquipmentType[] = [
  { id: 1, brand: 'John Deere', model: 'Trator 5078E', ownerId: 1 },
  { id: 2, brand: 'Valtra', model: 'Pulverizador BS3330H', ownerId: 2 },
  { id: 3, brand: 'Massey Ferguson', model: 'Colheitadeira MF 9895', ownerId: 3 },
  { id: 4, brand: 'Case IH', model: 'Trator Magnum 340', ownerId: 4 },
  { id: 5, brand: 'New Holland', model: 'Trator T7.245', ownerId: 5 },
  { id: 6, brand: 'Stara', model: 'Imperador 3.0', ownerId: 1 },
  { id: 7, brand: 'MF', model: '7415', ownerId: 6 },
  { id: 8, brand: 'Case IH', model: '8250', ownerId: 2 },
];

const initialElectriciansData: EletricistaType[] = [
    { id: 1, name: 'Carlos Santana', phone: '(66) 9 9988-7766', email: 'carlos@email.com', status: 'Disponível', pixKey: 'carlos@pix.com', commissionServices: 10, commissionParts: 2, commissionTravel: 0, notes: 'Especialista em colheitadeiras.'},
    { id: 2, name: 'Bruno Alves', phone: '(66) 9 9911-2233', email: 'bruno@email.com', status: 'Férias', pixKey: '123.456.789-00', commissionServices: 12, commissionParts: 0, commissionTravel: 5, notes: ''},
];

const initialServiceOrdersData: ServiceOrderType[] = [
    { 
    id: 395039, 
    osNumber: 395039,
    date: '2025-08-24T22:54:00.000Z',
    clientName: 'gfghjk',
    equipment: 'Equipamento X',
    farm: 'Fazenda Y', 
    status: 'Concluída',
    reportedProblem: 'Problema relatado como placeholder.',
    serviceDescription: 'Descrição do serviço placeholder.',
    items: [],
    signed: true,
    paid: true,
    creatorId: 2,
  },
  { 
    id: 93, 
    osNumber: 93,
    date: new Date().toISOString(),
    dueDate: '2025-09-13T00:00:00.000Z',
    clientName: 'CASSIANO DAMIANI', 
    equipment: 'MF 7415', 
    farm: 'Fazenda Damiani', 
    status: 'Concluída',
    hours: '4276.4',
    reportedProblem: 'Ventilador do ar condicionado com ruído excessivo (roncando).',
    serviceDescription: 'Foi realizada a substituição do ventilador do ar condicionado, que apresentava ruído excessivo (roncando).\nAlém disso, após a manutenção mecânica, foi efetuada a recarga de gás e óleo do sistema de ar condicionado.\nTambém foi instalado um novo relógio de temperatura, substituindo o componente anterior que se encontrava danificado.',
    items: [
      { id: 1, type: 'product', quantity: 1, description: 'Ventilador A/C 12V universal', func: 'N/A', department: 'EST', value: 486.00, electricianId: 1 },
      { id: 2, type: 'product', quantity: 1, description: 'Carga de óleo PAG100', func: 'N/A', department: 'EST', value: 35.00 },
      { id: 3, type: 'product', quantity: 1, description: 'Carga de gas R134a', func: 'N/A', department: 'EST', value: 350.00 },
      { id: 4, type: 'product', quantity: 1, description: 'Relogio de temperatura universal', func: 'N/A', department: 'EST', value: 320.00 },
      { id: 5, type: 'service', quantity: 1, description: 'Mão de obra', func: '1-L', department: 'MEC', value: 680.00, electricianId: 1 },
      { id: 6, type: 'service', quantity: 1, description: 'Material de limpeza', func: '1-L', department: 'MEC', value: 45.00, electricianId: 1 },
      { id: 7, type: 'service', quantity: 1, description: 'Limpeza caixa de ar condicionado', func: '1-L', department: 'ELE', value: 400.00, electricianId: 1 },
      { id: 8, type: 'service', quantity: 110, description: 'Deslocamento', func: '1-L', department: 'GER', value: 3.50, electricianId: 2 },
      { id: 9, type: 'service', quantity: 2, description: 'Pedagio BR163', func: '1-L', department: 'GER', value: 9.00 },
      { id: 10, type: 'service', quantity: 2, description: 'Pedagio rodovia do Barreiro', func: '1-L', department: 'GER', value: 10.00 },
    ],
    signed: true,
    paid: true,
    creatorId: 2,
  },
   { 
    id: 2, 
    osNumber: 102,
    date: '2024-07-21T00:00:00.000Z',
    dueDate: '2024-08-20T00:00:00.000Z',
    clientName: 'Maria Oliveira', 
    equipment: 'Colheitadeira Case IH 8250', 
    farm: 'Sítio Recanto Verde', 
    status: 'Em andamento',
    reportedProblem: 'Sistema de ar condicionado não está gelando.',
    serviceDescription: 'Verificação inicial aponta possível vazamento de gás. Teste de pressão em andamento.',
    items: [
      { id: 1, type: 'service', quantity: 1, description: 'DIAGNÓSTICO AR CONDICIONADO', func: '1-L', department: 'ELE', value: 150.00, electricianId: 1 },
    ],
    signed: false,
    paid: false,
    creatorId: 3,
  },
];

const initialDepartmentsData: DepartmentType[] = [
    { id: 1, name: 'Administrativo' },
    { id: 2, name: 'Operacional' },
    { id: 3, name: 'Vendas' },
];

const initialUsersData: User[] = [
    { id: 1, username: 'admin', password: '123', role: 'admin' },
    { id: 2, username: 'supervisor', password: '123', role: 'supervisor' },
    { id: 3, username: 'carlos.santana', password: '123', role: 'eletricista', electricianId: 1 },
];


const App: React.FC = () => {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  const [companyInfo, setCompanyInfo] = useState<CompanyInfoType>({
    logoUrl: 'https://i.imgur.com/J37tN64.png',
    name: 'AGRO VOLTS ASSISTÊNCIA ELÉTRICA EM MAQUINAS AGRICOLAS',
    cnpj: '57.121.776/0001-87',
    phone: '(66) 9 9913-7959',
    email: 'agrovolts.sorrisomt@gmail.com',
  });

  const [clients, setClients] = useState<Client[]>(initialClientsData);
  const [equipment, setEquipment] = useState<EquipmentType[]>(initialEquipmentData);
  const [electricians, setElectricians] = useState<EletricistaType[]>(initialElectriciansData);
  const [serviceOrders, setServiceOrders] = useState<ServiceOrderType[]>(initialServiceOrdersData);
  const [financialEntries, setFinancialEntries] = useState<FinancialEntry[]>([]);
  const [departments, setDepartments] = useState<DepartmentType[]>(initialDepartmentsData);
  const [users, setUsers] = useState<User[]>(initialUsersData);

  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
  };

  const handleLogout = () => {
    setCurrentUser(null);
  };

  // Handlers
  const handleSaveClient = (clientData: Omit<Client, 'id'>, id?: number) => {
    if (id) {
      setClients(clients.map(c => c.id === id ? { ...c, ...clientData } : c));
    } else {
      const newClient: Client = { id: Date.now(), ...clientData };
      setClients(prev => [...prev, newClient]);
    }
  };

  const handleSaveEquipment = (equipData: Omit<EquipmentType, 'id'>, id?: number) => {
     if (id) {
      setEquipment(equipment.map(e => e.id === id ? { ...e, ...equipData } : e));
    } else {
      const newEquipment: EquipmentType = { id: Date.now(), ...equipData };
      setEquipment(prev => [...prev, newEquipment]);
    }
  }
  
  const handleSaveEletricista = (eletricistaData: Omit<EletricistaType, 'id'>, id?: number) => {
    if (id) {
        setElectricians(electricians.map(e => e.id === id ? { ...e, ...eletricistaData } : e));
    } else {
        const newEletricista: EletricistaType = { id: Date.now(), ...eletricistaData };
        setElectricians(prev => [...prev, newEletricista].sort((a,b) => a.name.localeCompare(b.name)));
    }
  };
  
  const handleSaveServiceOrder = (orderData: ServiceOrderType) => {
      const isEditing = serviceOrders.some(o => o.id === orderData.id);
      if (isEditing) {
          setServiceOrders(serviceOrders.map(o => o.id === orderData.id ? orderData : o));
      } else {
          const newOrderNumber = Math.max(0, ...serviceOrders.map(o => o.osNumber)) + 1;
          const newOrder = { ...orderData, id: Date.now(), osNumber: newOrderNumber };
          setServiceOrders([...serviceOrders, newOrder]);
          
          // Create corresponding financial entry
          const totalValue = newOrder.items.reduce((sum, item) => sum + (item.quantity * item.value), 0);
          const newEntry: FinancialEntry = {
            id: Date.now(),
            type: 'revenue',
            description: `Receita O.S. #${newOrder.osNumber} - ${newOrder.clientName}`,
            amount: totalValue,
            dueDate: newOrder.dueDate || new Date().toISOString(),
            status: 'Pendente',
            osNumber: newOrder.osNumber
          };
          setFinancialEntries(prev => [...prev, newEntry]);
      }
  };
  
  const handleUpdateServiceOrder = (updatedOrder: ServiceOrderType) => {
      setServiceOrders(prevOrders => prevOrders.map(o => o.id === updatedOrder.id ? updatedOrder : o));
  };
  
  const handleSaveFinancialEntry = (entryData: Omit<FinancialEntry, 'id'>, id?: number) => {
      if (id) {
          setFinancialEntries(financialEntries.map(e => e.id === id ? { ...e, ...entryData } : e));
      } else {
          const newEntry: FinancialEntry = { id: Date.now(), ...entryData };
          setFinancialEntries(prev => [...prev, newEntry]);
      }
  };
  
  const handleSaveDepartment = (name: string) => {
    if (name && !departments.some(d => d.name.toLowerCase() === name.toLowerCase())) {
        const newDepartment: DepartmentType = { id: Date.now(), name };
        setDepartments(prev => [...prev, newDepartment].sort((a,b) => a.name.localeCompare(b.name)));
    }
  };
  
  const handleSaveUser = (userData: Omit<User, 'id'>, id?: number) => {
    if (id) {
        setUsers(users.map(u => u.id === id ? { ...u, ...userData, id } : u));
    } else {
        const newUser: User = { id: Date.now(), ...userData };
        setUsers(prev => [...prev, newUser]);
    }
  };

  return (
    <div className="bg-gray-100 dark:bg-gray-900 min-h-screen text-gray-800 dark:text-gray-200">
      {currentUser ? 
        <Home 
            onLogout={handleLogout}
            currentUser={currentUser}
            companyInfo={companyInfo}
            onSaveCompanyInfo={setCompanyInfo}
            clients={clients}
            onSaveClient={handleSaveClient}
            equipment={equipment}
            onSaveEquipment={handleSaveEquipment}
            electricians={electricians}
            onSaveEletricista={handleSaveEletricista}
            serviceOrders={serviceOrders}
            onUpdateServiceOrders={setServiceOrders}
            onSaveServiceOrder={handleSaveServiceOrder}
            onUpdateServiceOrder={handleUpdateServiceOrder}
            financialEntries={financialEntries}
            onSaveFinancialEntry={handleSaveFinancialEntry}
            departments={departments}
            onSaveDepartment={handleSaveDepartment}
            users={users}
            onSaveUser={handleSaveUser}
        /> : 
        <Login onLoginSuccess={handleLoginSuccess} users={users} />}
    </div>
  );
};

export default App;
