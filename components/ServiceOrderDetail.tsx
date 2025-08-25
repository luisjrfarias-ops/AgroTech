
import React, { useMemo, useState } from 'react';
import { PrintIcon, EditIcon, SignatureIcon } from './Icons';
import { ServiceOrderType, CompanyInfoType, User } from '../types';
import SignatureModal from './SignatureModal';

interface ServiceOrderDetailProps {
    order: ServiceOrderType;
    companyInfo: CompanyInfoType;
    onBack: () => void;
    onEdit: (order: ServiceOrderType) => void;
    onUpdateOrder: (order: ServiceOrderType) => void;
    currentUser: User;
}

const ServiceOrderDetail: React.FC<ServiceOrderDetailProps> = ({ order, companyInfo, onBack, onEdit, onUpdateOrder, currentUser }) => {
    const [showSignatureModal, setShowSignatureModal] = useState(false);
    
    const canManage = currentUser.role === 'admin' || currentUser.role === 'supervisor';
    const isElectrician = currentUser.role === 'eletricista';

    const formatCurrency = (value: number) => {
        return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
    };
    
    const { products, services } = useMemo(() => {
        const products = order.items.filter(item => item.type === 'product');
        const services = order.items.filter(item => item.type === 'service');
        return { products, services };
    }, [order.items]);

    const totals = useMemo(() => {
        const servicesTotal = services.reduce((acc, item) => acc + (item.quantity * item.value), 0);
        const productsTotal = products.reduce((acc, item) => acc + (item.quantity * item.value), 0);
        return {
            services: servicesTotal,
            products: productsTotal,
            grandTotal: servicesTotal + productsTotal,
        };
    }, [products, services]);
    
    const handleSaveSignature = (signatureDataUrl: string, signerName: string) => {
        const updatedOrder = {
            ...order,
            signed: true,
            signatureDataUrl,
            signerName,
            status: 'Concluída' as 'Concluída',
        };
        onUpdateOrder(updatedOrder);
        setShowSignatureModal(false);
    };

    const renderTable = (title: string, items: ServiceOrderType['items'], subtotal: number) => (
        <section className="mt-2">
            <h3 className="font-bold text-sm mb-1">{title}</h3>
            <table className="w-full text-xs border-y border-black">
                <thead>
                    <tr className="text-left">
                        <th className="py-1">Qtd.</th>
                        <th className="py-1">Descrição</th>
                        {!isElectrician && <th className="py-1 text-right">Valor</th>}
                        {!isElectrician && <th className="py-1 text-right pr-1">Valor total</th>}
                    </tr>
                </thead>
                <tbody>
                    {items.map(item => (
                        <tr key={item.id}>
                            <td className="py-0.5">{item.quantity}</td>
                            <td className="py-0.5">{item.description}</td>
                            {!isElectrician && <td className="py-0.5 text-right">{item.value.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>}
                            {!isElectrician && <td className="py-0.5 text-right pr-1">{(item.quantity * item.value).toLocaleString('pt-BR', { minimumFractionDigits: 2 })}</td>}
                        </tr>
                    ))}
                </tbody>
            </table>
            {!isElectrician && (
                <div className="text-right font-bold text-sm mt-1">
                    Valor total de {title.toLowerCase()}: {formatCurrency(subtotal)}
                </div>
            )}
        </section>
    );
    
    return (
        <div className="space-y-6">
            <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 no-print">
                <div>
                    <h1 className="text-3xl font-bold text-gray-800 dark:text-white">
                        Detalhes da O.S. <span className="font-mono">#{order.osNumber}</span>
                    </h1>
                    <p className="mt-1 text-gray-600 dark:text-gray-400">Visualize as informações completas da ordem de serviço.</p>
                </div>
                 <div className="flex items-center gap-2">
                    <button
                        onClick={onBack}
                        className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 dark:bg-gray-700 dark:text-gray-200 dark:border-gray-600 dark:hover:bg-gray-600"
                    >
                        &larr; Voltar
                    </button>
                    {!order.signed && (
                        <button onClick={() => setShowSignatureModal(true)} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-purple-600 rounded-md shadow-sm hover:bg-purple-700">
                            <SignatureIcon /> Assinar
                        </button>
                    )}
                    {canManage && (
                        <button onClick={() => onEdit(order)} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-blue-500 rounded-md shadow-sm hover:bg-blue-600">
                            <EditIcon /> Editar
                        </button>
                    )}
                    <button onClick={() => window.print()} className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-white bg-agro-text rounded-md shadow-sm hover:bg-agro-text-hover">
                        <PrintIcon /> Imprimir
                    </button>
                </div>
            </header>

            <div id="printable-content" className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-6 sm:p-8 lg:p-10 font-sans">
                {/* Print Header */}
                <header className="flex justify-between items-start border-b-2 border-black pb-2">
                    <div className="flex items-center gap-3">
                        <img src={companyInfo.logoUrl} alt="Logo" className="h-16 w-auto" />
                        <div className="text-xs">
                            <h1 className="font-bold text-sm">{companyInfo.name}</h1>
                            <p>{companyInfo.cnpj}</p>
                            <p>{companyInfo.phone}</p>
                            <p>{companyInfo.email}</p>
                        </div>
                    </div>
                    <div className="text-right text-xs">
                        <p className="font-bold">DATA {new Date(order.date).toLocaleDateString('pt-BR')}</p>
                        {order.paid && <p className="font-bold text-agro-text">SITUAÇÃO: PAGA</p>}
                    </div>
                </header>
                
                <div className="text-center my-2">
                    <h2 className="text-lg font-bold">Ordem de serviço número {order.osNumber}</h2>
                </div>

                {/* Client/Equipment Info */}
                <section className="border-y-2 border-black p-1 text-xs">
                    <p><span className="font-bold">Cliente:</span> {order.clientName}</p>
                    <div className="grid grid-cols-2">
                        <p><span className="font-bold">Equipamento:</span> {order.equipment || 'Não informado'}</p>
                        <p><span className="font-bold">Frota:</span> {order.fleet || 'Não informado'}</p>
                        <p><span className="font-bold">Chassi:</span> {order.chassi || 'Não informado'}</p>
                        <p><span className="font-bold">Horas:</span> {order.hours || 'Não informado'}</p>
                    </div>
                </section>

                {/* Products */}
                {products.length > 0 && renderTable('Produtos', products, totals.products)}
                
                {/* Services */}
                {services.length > 0 && renderTable('Serviços', services, totals.services)}

                {/* Total */}
                {!isElectrician && (
                    <div className="text-right font-bold text-base mt-2 pt-1 border-t-2 border-black">
                        Total: {formatCurrency(totals.grandTotal)}
                    </div>
                )}

                {/* Observations */}
                <section className="mt-4 text-xs whitespace-pre-wrap">
                    <p>{order.serviceDescription}</p>
                </section>
                
                {/* Signature */}
                <footer className="mt-16 text-center">
                    <div className="inline-block">
                       <div className="h-16 mb-1">
                         {order.signed && order.signatureDataUrl && (
                           <img src={order.signatureDataUrl} alt="Assinatura" className="h-16 w-64 object-contain mx-auto" />
                         )}
                       </div>
                        <div className="border-t border-black w-64 pt-1 text-sm">
                            <p>{order.signerName || order.clientName}</p>
                        </div>
                    </div>
                </footer>
            </div>
            
            {showSignatureModal && (
                <SignatureModal 
                    onClose={() => setShowSignatureModal(false)}
                    onSave={handleSaveSignature}
                    clientName={order.clientName}
                />
            )}
        </div>
    );
};

export default ServiceOrderDetail;