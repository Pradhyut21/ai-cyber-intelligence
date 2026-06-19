'use client';

import React, { useState } from 'react';
import { Message } from '@/lib/db-seed';
import { useI18n } from '@/lib/i18n';
import { useAppStore } from '@/lib/store';
import { FileDown, ShieldAlert } from 'lucide-react';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { toast } from 'react-hot-toast';

interface ExportButtonProps {
  conversationTitle: string;
  messages: Message[];
}


export const ExportButton: React.FC<ExportButtonProps> = ({ 
  conversationTitle, 
  messages 
}) => {
  const { t } = useI18n();
  const { currentUser } = useAppStore();
  const [exporting, setExporting] = useState(false);

  const handleExport = async () => {
    if (messages.length === 0) return;
    setExporting(true);

    try {
      // Create a hidden export element in DOM
      const exportContainer = document.createElement('div');
      exportContainer.style.position = 'absolute';
      exportContainer.style.left = '-9999px';
      exportContainer.style.top = '-9999px';
      exportContainer.style.width = '790px'; // Approx A4 width in pixels at standard DPI
      exportContainer.style.padding = '40px';
      exportContainer.style.backgroundColor = '#FFFFFF';
      exportContainer.style.fontFamily = 'system-ui, sans-serif';
      exportContainer.style.color = '#1A1A1A';

      // 1. Government Header Setup
      const header = `
        <div style="border-bottom: 2px solid #C8102E; padding-bottom: 15px; margin-bottom: 30px; display: flex; align-items: center; justify-content: space-between;">
          <div style="display: flex; align-items: center; gap: 15px;">
            <div style="width: 45px; height: 45px; border-radius: 50%; background-color: #C8102E; display: flex; align-items: center; justify-content: center; border: 2px solid #1A1A1A;">
              <span style="color: white; font-weight: bold; font-size: 16px;">✦</span>
            </div>
            <div>
              <h1 style="margin: 0; font-size: 18px; font-weight: 800; color: #C8102E; letter-spacing: 1px;">KARNATAKA STATE POLICE</h1>
              <p style="margin: 0; font-size: 11px; font-weight: bold; color: #6B7280; text-transform: uppercase;">ANVESHA (ಅನ್ವೇಷಣೆ) — CRIME INTELLIGENCE DOSSIER</p>
            </div>
          </div>
          <div style="text-align: right;">
            <p style="margin: 0; font-size: 10px; font-weight: bold; color: #C8102E;">CLASSIFICATION: SECURE</p>
            <p style="margin: 2px 0 0 0; font-size: 9px; color: #6B7280;">Date: ${new Date().toLocaleDateString()}</p>
          </div>
        </div>
      `;

      // 2. Dossier Metadata Info
      const metadata = `
        <div style="background-color: #F8FAFC; border: 1px solid #E2E8F0; padding: 15px; border-radius: 8px; margin-bottom: 30px; font-size: 11px; display: grid; grid-template-cols: 1fr 1fr; gap: 10px; line-height: 1.5;">
          <div><strong>Case Subject:</strong> ${conversationTitle}</div>
          <div><strong>Investigator:</strong> ${currentUser.name}</div>
          <div><strong>Station Limit:</strong> ${currentUser.station}</div>
          <div><strong>District Limit:</strong> ${currentUser.district}</div>
        </div>
      `;

      // 3. Conversation Logs Render
      let conversationHtml = `<div style="display: flex; flex-direction: column; gap: 20px;">`;
      messages.forEach((msg, idx) => {
        const isUser = msg.role === 'user';
        const speaker = isUser ? 'INVESTIGATOR' : 'ANVESHA AI';
        const bg = isUser ? '#F8FAFC' : '#FFFFFF';
        const borderLeft = isUser ? '3px solid #64748B' : '3px solid #C8102E';
        
        // Format Citations if present
        let citationsHtml = '';
        if (msg.citations && msg.citations.length > 0) {
          citationsHtml = `
            <div style="margin-top: 10px; padding-top: 8px; border-top: 1px dashed #E2E8F0; font-size: 10px; color: #C8102E; font-weight: bold;">
              CITED RECORDS: ${msg.citations.join(', ')}
            </div>
          `;
        }

        conversationHtml += `
          <div style="background-color: ${bg}; border: 1px solid #E2E8F0; border-left: ${borderLeft}; padding: 15px; border-radius: 6px;">
            <div style="display: flex; justify-content: space-between; margin-bottom: 8px; font-size: 10px; font-weight: bold; color: #6B7280;">
              <span>[${idx + 1}] ${speaker}</span>
              <span>${new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>
            <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #1A1A1A; white-space: pre-wrap;">${msg.content}</p>
            ${citationsHtml}
          </div>
        `;
      });
      conversationHtml += `</div>`;

      // 4. Government Security Disclaimer Footer
      const footer = `
        <div style="margin-top: 40px; border-top: 1px solid #E2E8F0; padding-top: 15px; text-align: center; font-size: 9px; color: #6B7280; font-weight: bold; line-height: 1.4;">
          <p style="margin: 0; color: #C8102E;">GENERATED BY ANVESHA | FOR OFFICIAL KSP INVESTIGATIVE USE ONLY</p>
          <p style="margin: 2px 0 0 0;">RESTRICTED DISTRIBUTION | DO NOT COPY | NOT FOR PUBLIC DISCLOSURE</p>
        </div>
      `;

      // Put it all together
      exportContainer.innerHTML = `
        <div style="min-height: 1020px; display: flex; flex-direction: column; justify-content: space-between;">
          <div>
            ${header}
            ${metadata}
            ${conversationHtml}
          </div>
          ${footer}
        </div>
      `;

      document.body.appendChild(exportContainer);

      // Convert hidden element to canvas
      const canvas = await html2canvas(exportContainer, {
        scale: 2, // higher quality
        useCORS: true
      });

      document.body.removeChild(exportContainer);

      // Setup PDF dimensions
      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgWidth = 210; // A4 width in mm
      const pageHeight = 295; // A4 height in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;
      let heightLeft = imgHeight;
      let position = 0;

      // Add pages if transcript overflowed A4 height limits
      pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
      heightLeft -= pageHeight;

      while (heightLeft >= 0) {
        position = heightLeft - imgHeight;
        pdf.addPage();
        pdf.addImage(imgData, 'PNG', 0, position, imgWidth, imgHeight);
        heightLeft -= pageHeight;
      }

      const safeTitle = conversationTitle.toLowerCase().replace(/[^a-z0-9]/g, '_');
      pdf.save(`anvesha_dossier_${safeTitle}.pdf`);
      toast.success("Investigation log exported");


    } catch (error) {
      console.error('PDF generation error:', error);
      alert('Failed to generate PDF. Please try again.');
    } finally {
      setMockExportFlag(false);
    }
  };

  // Helper setter wrapper
  const setMockExportFlag = (flag: boolean) => {
    setExporting(flag);
  };

  return (
    <button
      onClick={handleExport}
      disabled={exporting || messages.length === 0}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 bg-[#C8102E] text-white hover:bg-red-800 text-xs font-bold rounded-lg shadow transition disabled:opacity-50 disabled:cursor-not-allowed`}
    >
      <FileDown className="w-4 h-4 shrink-0" />
      <span>{exporting ? 'Exporting...' : t('exportPdf')}</span>
    </button>
  );
};
export default ExportButton;
