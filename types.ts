export type Status = 'Aberta' | 'Em andamento' | 'Concluída' | 'Cancelada';
export type ItemType = 'service' | 'product';

export interface Item {
    id: number;
    type: ItemType;
    quantity: number;
    description: string;
    func: string;
    department?: string;
    value: number;
    electricianId?: number;
}

export interface ServiceOrderType {
    id: number;
    osNumber: number;
    date: string;
    clientName: string;
    equipment: string;
    farm: string;
    chassi?: string;
    fleet?: string;
    hours?: string;
    status: Status;
    reportedProblem: string;
    serviceDescription: string;
    items: Item[];
    signed?: boolean;
    signatureDataUrl?: string;
    signerName?: string;
    paid?: boolean;
    dueDate?: string;
    creatorId?: number;
}

export type ClientStatus = 'Ativo' | 'Inativo';

export interface Client {
  id: number;
  name: string;
  cpfCnpj: string;
  farm: string;
  status: ClientStatus;
}

export interface EquipmentType {
    id: number;
    brand: string;
    model: string;
    ownerId: number;
}

export interface CompanyInfoType {
    logoUrl: string;
    name: string;
    cnpj: string;
    phone: string;
    email: string;
}

export type FinancialEntryType = 'expense' | 'revenue';
export type FinancialEntryStatus = 'Pendente' | 'Pago';

export interface FinancialEntry {
  id: number;
  type: FinancialEntryType;
  description: string;
  amount: number;
  dueDate: string; // ISO string
  department?: string;
  status: FinancialEntryStatus;
  notes?: string;
  osNumber?: number;
}

export type EletricistaStatus = 'Disponível' | 'Indisponível' | 'Férias';

export interface EletricistaType {
  id: number;
  name: string;
  phone: string;
  email?: string;
  status: EletricistaStatus;
  pixKey?: string;
  notes?: string;
  commissionServices: number; // Percentage
  commissionParts: number;    // Percentage
  commissionTravel: number;   // Percentage
}

export interface DepartmentType {
  id: number;
  name: string;
}

export type UserRole = 'admin' | 'supervisor' | 'eletricista';

export interface User {
  id: number;
  username: string;
  password?: string;
  role: UserRole;
  electricianId?: number; // Link to EletricistaType id
}