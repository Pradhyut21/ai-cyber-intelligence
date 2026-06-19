'use client';

import React, { useEffect, useRef } from 'react';
import { db } from '@/lib/supabase';
import cytoscape from 'cytoscape';

interface ChatMiniNetworkProps {
  mentionedCases: string[];  // FIR numbers
  mentionedAccused: string[]; // accused IDs
  height?: number;
}

export const ChatMiniNetwork: React.FC<ChatMiniNetworkProps> = ({ 
  mentionedCases, 
  mentionedAccused,
  height
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!containerRef.current || (mentionedCases.length === 0 && mentionedAccused.length === 0)) {
      return;
    }

    // Resolve case IDs from FIR numbers
    const caseIds = db.getCases()
      .filter(c => mentionedCases.includes(c.fir_number))
      .map(c => c.id);

    // Dynamic map to accumulate nodes
    const resolvedNodes = new Map<string, { id: string; label: string; color: string; shape: string; type: string }>();

    // 1. Add explicitly mentioned accused
    mentionedAccused.forEach(accId => {
      const acc = db.getAccusedById(accId);
      if (acc) {
        resolvedNodes.set(accId, {
          id: accId,
          label: acc.alias || acc.name,
          color: '#C8102E', // Red for accused
          shape: 'ellipse',
          type: 'accused'
        });
      }
    });

    // 2. Add explicitly mentioned cases
    caseIds.forEach(caseId => {
      const c = db.getCaseById(caseId);
      if (c) {
        resolvedNodes.set(caseId, {
          id: caseId,
          label: c.fir_number,
          color: '#1A1A1A', // Dark square for cases
          shape: 'rectangle',
          type: 'case'
        });
      }
    });

    // 3. Expand nodes if total is under 6
    // Add linked cases for each accused in graph
    if (resolvedNodes.size < 6) {
      const currentAccIds = Array.from(resolvedNodes.values())
        .filter(n => n.type === 'accused')
        .map(n => n.id);
      for (const accId of currentAccIds) {
        if (resolvedNodes.size >= 6) break;
        const linked = db.getCasesForAccused(accId);
        for (const c of linked) {
          if (resolvedNodes.size >= 6) break;
          if (!resolvedNodes.has(c.id)) {
            resolvedNodes.set(c.id, {
              id: c.id,
              label: c.fir_number,
              color: '#1A1A1A',
              shape: 'rectangle',
              type: 'case'
            });
          }
        }
      }
    }

    // Add linked accused for each case in graph
    if (resolvedNodes.size < 6) {
      const currentCaseIds = Array.from(resolvedNodes.values())
        .filter(n => n.type === 'case')
        .map(n => n.id);
      for (const caseId of currentCaseIds) {
        if (resolvedNodes.size >= 6) break;
        const linked = db.getAccusedForCase(caseId);
        for (const acc of linked) {
          if (resolvedNodes.size >= 6) break;
          if (!resolvedNodes.has(acc.id)) {
            resolvedNodes.set(acc.id, {
              id: acc.id,
              label: acc.alias || acc.name,
              color: '#C8102E',
              shape: 'ellipse',
              type: 'accused'
            });
          }
        }
      }
    }

    // Add accomplices (accused-accused relationships)
    if (resolvedNodes.size < 6) {
      const currentAccIds = Array.from(resolvedNodes.values())
        .filter(n => n.type === 'accused')
        .map(n => n.id);
      const allRelations = db.getRelationships();
      for (const r of allRelations) {
        if (resolvedNodes.size >= 6) break;
        if (r.entity_a_type === 'accused' && currentAccIds.includes(r.entity_a_id)) {
          if (r.entity_b_type === 'accused' && !resolvedNodes.has(r.entity_b_id)) {
            const acc = db.getAccusedById(r.entity_b_id);
            if (acc) {
              resolvedNodes.set(acc.id, {
                id: acc.id,
                label: acc.alias || acc.name,
                color: '#C8102E',
                shape: 'ellipse',
                type: 'accused'
              });
            }
          }
        }
      }
    }

    // Compile elements array
    const elements: cytoscape.ElementDefinition[] = [];

    // Push node definitions
    resolvedNodes.forEach(node => {
      elements.push({
        data: node
      });
    });

    const activeNodeIds = new Set(resolvedNodes.keys());

    // Link accused nodes to case nodes
    const caseAccusedLinks = db.getCaseAccused().filter(ca => 
      activeNodeIds.has(ca.case_id) && activeNodeIds.has(ca.accused_id)
    );

    caseAccusedLinks.forEach((link, idx) => {
      elements.push({
        data: {
          id: `link_ca_${idx}`,
          source: link.accused_id,
          target: link.case_id,
          label: link.role,
          style: 'solid'
        }
      });
    });

    // Add relationships between accused nodes
    const allRelations = db.getRelationships();
    allRelations.forEach((r, idx) => {
      const inA = activeNodeIds.has(r.entity_a_id);
      const inB = activeNodeIds.has(r.entity_b_id);

      if (inA && inB) {
        elements.push({
          data: {
            id: `link_rel_${idx}`,
            source: r.entity_a_id,
            target: r.entity_b_id,
            label: r.relationship_type,
            style: 'dashed'
          }
        });
      }
    });

    // Initialize Cytoscape
    const cy = cytoscape({
      container: containerRef.current,
      elements: elements,
      style: [
        {
          selector: 'node',
          style: {
            'label': 'data(label)',
            'background-color': 'data(color)',
            'shape': 'data(shape)' as any,
            'color': '#1f2937',
            'font-size': '11px',
            'font-weight': 'bold',

            'text-margin-y': 4,
            'text-valign': 'bottom',
            'text-halign': 'center',
            'width': '14px',
            'height': '14px',
            'border-width': '1px',
            'border-color': '#ffffff'
          }
        },
        {
          selector: 'edge',
          style: {
            'width': 1.5,
            'line-color': '#94a3b8',
            'target-arrow-color': '#94a3b8',
            'target-arrow-shape': 'triangle',
            'curve-style': 'bezier',
            'font-size': '6px',
            'label': 'data(label)',
            'color': '#475569',
            'text-rotation': 'autorotate',
            'text-margin-y': -6,
            'line-style': 'data(style)' as any
          }
        }
      ],
      layout: {
        name: 'cose',
        fit: true,
        padding: 15
      },
      userZoomingEnabled: false,
      userPanningEnabled: false,
      boxSelectionEnabled: false
    });

    return () => {
      cy.destroy();
    };

  }, [mentionedCases, mentionedAccused]);

  const isEmpty = mentionedCases.length === 0 && mentionedAccused.length === 0;
  const h = height || 160;

  return (
    <div className="w-full bg-neutral-50 rounded-xl border border-neutral-200 overflow-hidden">
      <div className="px-3 py-1.5 bg-neutral-100 border-b border-neutral-200 flex items-center justify-between">
        <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-wide">
          Entity Linkages Network
        </span>
      </div>
      
      {isEmpty ? (
        <div 
          className="flex items-center justify-center text-center p-4"
          style={{ height: `${h}px` }}
        >
          <span className="text-[10px] font-bold text-neutral-400">
            No entities currently detected.
          </span>
        </div>
      ) : (
        <div 
          ref={containerRef} 
          className="w-full bg-neutral-50" 
          style={{ height: `${h}px` }}
        />
      )}
    </div>
  );
};
export default ChatMiniNetwork;
