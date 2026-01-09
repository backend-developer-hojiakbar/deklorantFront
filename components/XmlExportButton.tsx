
import React, { useState } from 'react';
import { Download, CheckCircle, FileCode } from 'lucide-react';
import { DeclarationData } from '../types';

interface Props {
  data: Partial<DeclarationData>;
}

const XmlExportButton: React.FC<Props> = ({ data }) => {
  const [isExporting, setIsExporting] = useState(false);
  const [exported, setExported] = useState(false);

  const handleExport = () => {
    setIsExporting(true);
    
    // Improved XML structure closer to real VED-Declarant import format
    // Now includes Certificates logic and better formatting
    const xmlContent = `<?xml version="1.0" encoding="UTF-8"?>
<GTDDocument xmlns="http://www.customs.uz/gtd/2024">
    <Header>
        <DocumentID>${crypto.randomUUID()}</DocumentID>
        <ExportDate>${new Date().toISOString()}</ExportDate>
        <Software>AI-TradeAssist v2.0 (Autonomous)</Software>
    </Header>
    <Declaration>
        <Contract>
            <Number>${data.contractNumber || 'UNKNOWN'}</Number>
            <Date>${data.invoiceDate || ''}</Date>
            <CurrencyCode>${data.currency || 'USD'}</CurrencyCode>
            <TotalAmount>${data.totalValue || 0}</TotalAmount>
            <Partner>${data.partnerName || 'UNKNOWN'}</Partner>
        </Contract>
        <GoodsList>
            ${(data.products || []).map((p, idx) => `
            <GoodItem SerialNumber="${idx + 1}">
                <Description>${p.name} - ${p.description || ''}</Description>
                <HSCode>${p.hsCode}</HSCode>
                <WeightNetto>${p.netto}</WeightNetto>
                <WeightBrutto>${p.brutto}</WeightBrutto>
                <InvoiceValue>${p.price}</InvoiceValue>
                <CustomsValue>${(p.calculation?.total || 0) * 0.8}</CustomsValue>
                <RequiredCertificates>
                    ${(p.requiredCertificates || []).map(c => `<CertificateType>${c}</CertificateType>`).join('')}
                </RequiredCertificates>
            </GoodItem>`).join('')}
        </GoodsList>
        <CalculatedPayments>
            <TotalPayments>${(data.products || []).reduce((acc, p) => acc + (p.calculation?.total || 0), 0)}</TotalPayments>
        </CalculatedPayments>
    </Declaration>
</GTDDocument>`;

    setTimeout(() => {
      const blob = new Blob([xmlContent], { type: 'application/xml' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `AI-DECL-${data.contractNumber || 'draft'}.xml`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      setIsExporting(false);
      setExported(true);
      setTimeout(() => setExported(false), 3000);
    }, 1500);
  };

  return (
    <button
      onClick={handleExport}
      disabled={isExporting}
      className={`
        flex items-center justify-center gap-2 px-4 py-2 text-sm rounded-lg font-medium transition-all shadow-sm
        ${exported 
          ? 'bg-emerald-600 hover:bg-emerald-700 text-white' 
          : 'bg-white hover:bg-slate-50 text-indigo-600 border border-indigo-200'}
        disabled:opacity-70 disabled:cursor-not-allowed
      `}
    >
      {isExporting ? (
        <>
          <svg className="animate-spin h-4 w-4 text-current" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
          </svg>
          XML Generatsiya...
        </>
      ) : exported ? (
        <>
          <CheckCircle size={16} />
          Tayyor
        </>
      ) : (
        <>
          <FileCode size={16} />
          XML (E-Deklarant)
        </>
      )}
    </button>
  );
};

export default XmlExportButton;
