'use client';

import React, { useEffect, useRef, useState } from 'react';
import cytoscape from 'cytoscape';
import { db } from '@/lib/supabase';
import { useI18n } from '@/lib/i18n';
import { Search, Sliders, CheckCircle2, ShieldAlert, Heart, Landmark, MapPin, ZoomIn, RefreshCw, X, Eye } from 'lucide-react';
import Link from 'next/link';

export const NetworkGraph: React.FC = () => {
  const { t, isKn } = useI18n();
  const containerRef = useRef<HTMLDivElement | null>(null);
  const cyRef = useRef<cytoscape.Core | null>(null);

  // States for filters & controls
  const [searchQuery, setSearchQuery] = useState('');
  const [filterTypes, setFilterTypes] = useState({
    accused: true,
    victim: true,
    case: true,
    location: true,
    financial: true
  });
  const [strengthFilter, setStrengthFilter] = useState(1);
  const [highlightSource, setHighlightSource] = useState('');
  const [highlightTarget, setHighlightTarget] = useState('');
  const [clusterActive, setClusterActive] = useState(true);


  // Selected node state for right side-panel slide-in
  const [selectedNode, setSelectedNode] = useState<any>(null);
  const [slideOpen, setSlideOpen] = useState(false);

  // Hover tooltip state
  const [hoveredNode, setHoveredNode] = useState<any>(null);
  const [tooltipPos, setTooltipPos] = useState({ x: 0, y: 0 });

  // Raw fetched graph data
  const [rawNodes, setRawNodes] = useState<any[]>([]);
  const [rawEdges, setRawEdges] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // Fetch nodes and edges on mount
  useEffect(() => {
    const fetchGraph = async () => {
      try {
        const res = await fetch('/api/network');
        const data = await res.json();
        setRawNodes(data.nodes || []);
        setRawEdges(data.edges || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };
    fetchGraph();
  }, []);

  // Update Cytoscape Graph on filter changes
  useEffect(() => {
    if (loading || !containerRef.current) return;

    // Filter nodes based on checkboxes
    const activeNodes = rawNodes.filter(node => 
      filterTypes[node.data.type as keyof typeof filterTypes]
    );

    const activeNodeIds = new Set(activeNodes.map(n => n.data.id));

    // Filter edges based on:
    // 1) Both source and target nodes are active
    // 2) Strength exceeds current filter value (for relationships)
    const activeEdges = rawEdges.filter(edge => {
      const sourceActive = activeNodeIds.has(edge.data.source);
      const targetActive = activeNodeIds.has(edge.data.target);
      if (!sourceActive || !targetActive) return false;

      // If it has strength (accused-accused), filter by it
      if (edge.data.strength !== undefined) {
        return edge.data.strength >= strengthFilter;
      }
      return true;
    });

    // Compile elements array
    const filteredElements = [...activeNodes, ...activeEdges];

    // If cytoscape instance already exists, destroy it
    if (cyRef.current) {
      cyRef.current.destroy();
    }

    // Initialize Cytoscape
    const cy = cytoscape({
      container: containerRef.current,
      elements: filteredElements,
      style: [
        {
          selector: 'node',
          style: {
            'label': 'data(label)',
            'background-color': 'data(color)',
            'shape': 'data(shape)' as any,
            'color': '#1e293b',
            'font-family': 'Inter, sans-serif',
            'font-size': '12px',
            'font-weight': 'bold',

            'text-margin-y': 6,
            'text-valign': 'bottom',
            'text-halign': 'center',
            'width': (ele: any) => {
              const deg = ele.degree ? ele.degree() : 1;
              return `${Math.min(48, 18 + deg * 2.5)}px`;
            },
            'height': (ele: any) => {
              const deg = ele.degree ? ele.degree() : 1;
              return `${Math.min(48, 18 + deg * 2.5)}px`;
            },
            'border-width': '2px',
            'border-color': '#ffffff',
            'transition-property': 'background-color, border-color, border-width, opacity',
            'transition-duration': 0.3
          }
        },
        {
          selector: 'edge',
          style: {
            'width': 2,
            'line-color': '#cbd5e1',
            'target-arrow-color': '#cbd5e1',
            'target-arrow-shape': 'triangle',
            'curve-style': 'bezier',
            'font-size': '8px',
            'font-weight': 'bold',
            'label': 'data(label)',
            'color': '#64748b',
            'text-rotation': 'autorotate',
            'text-margin-y': -8,
            'line-style': 'data(style)' as any,
            'transition-property': 'line-color, target-arrow-color, width, opacity',
            'transition-duration': 0.3
          }
        },
        // Dimming class rules
        {
          selector: 'node.dimmed',
          style: {
            'opacity': 0.2
          }
        },
        {
          selector: 'edge.dimmed',
          style: {
            'opacity': 0.2
          }
        },
        // Gold highlight connection styles
        {
          selector: 'node.connected-highlight',
          style: {
            'border-color': '#F59E0B',
            'border-width': '4px',
            'background-color': '#F59E0B'
          }
        },
        {
          selector: 'edge.connected-highlight',
          style: {
            'line-color': '#F59E0B',
            'target-arrow-color': '#F59E0B',
            'width': 4
          }
        },
        // Classes for search / selection highlights
        {
          selector: 'node.highlighted',
          style: {
            'background-color': '#e11d48',
            'border-color': '#ffe4e6',
            'border-width': '4px',
            'width': '28px',
            'height': '28px'
          }
        },
        {
          selector: 'edge.highlighted',
          style: {
            'line-color': '#e11d48',
            'target-arrow-color': '#e11d48',
            'width': 4
          }
        },
        // Cluster highlighting styles
        {
          selector: 'node.cluster-a', // Bengaluru Cyber Gang
          style: { 'background-color': '#C8102E', 'border-color': '#fee2e2' }
        },
        {
          selector: 'node.cluster-b', // Hubballi Organized Crime
          style: { 'background-color': '#7C3AED', 'border-color': '#f3e8ff' }
        },
        {
          selector: 'node.cluster-c', // Mangaluru Trafficking Ring
          style: { 'background-color': '#059669', 'border-color': '#d1fae5' }
        }
      ],
      layout: {
        name: 'cose',
        idealEdgeLength: () => 100,
        nodeOverlap: 20,
        refresh: 20,
        fit: true,
        randomize: false,
        componentSpacing: 100,
        nodeRepulsion: () => 400000,
        edgeElasticity: () => 100,
        nestingFactor: 5,
        gravity: 80,
        numIter: 1000,
        initialTemp: 200,
        coolingFactor: 0.95,
        minTemp: 1.0
      } as any,
      userZoomingEnabled: true,
      userPanningEnabled: true,
      boxSelectionEnabled: false
    });

    // Node click handler
    cy.on('tap', 'node', (evt) => {
      const node = evt.target;
      setSelectedNode(node.data());
      setSlideOpen(true);

      // Gold connections highlighting
      cy.elements().removeClass('dimmed connected-highlight');
      const neighborhood = node.neighborhood();
      const unrelated = cy.elements().difference(neighborhood).difference(node);
      unrelated.addClass('dimmed');
      neighborhood.addClass('connected-highlight');
      node.removeClass('dimmed');
    });

    // Canvas click clears highlight
    cy.on('tap', (evt) => {
      if (evt.target === cy) {
        cy.elements().removeClass('dimmed connected-highlight');
        setSelectedNode(null);
        setSlideOpen(false);
      }
    });

    // Hover tooltip handlers
    cy.on('mouseover', 'node', (evt) => {
      const node = evt.target;
      const data = node.data();
      const pos = node.renderedPosition();
      setTooltipPos({ x: pos.x, y: pos.y - 15 });
      setHoveredNode({
        id: data.id,
        label: data.label,
        type: data.type,
        risk_score: data.risk_score || db.getAccusedById(data.id)?.risk_score || 'N/A'
      });
    });

    cy.on('mouseout', 'node', () => {
      setHoveredNode(null);
    });

    cyRef.current = cy;

    if (clusterActive) {
      const centers = {
        A: { x: 200, y: 220 },
        B: { x: 500, y: 150 },
        C: { x: 800, y: 220 },
        Others: { x: 500, y: 440 }
      };

      const networkA = ['acc_3', 'acc_11', 'acc_15', 'acc_21'];
      const networkB = ['acc_2', 'acc_8', 'acc_12', 'acc_16'];
      const networkC = ['acc_5', 'acc_4', 'acc_13', 'acc_17', 'acc_25'];

      cy.nodes().forEach((node) => {
        const id = node.id();
        let group: 'A' | 'B' | 'C' | 'Others' = 'Others';

        if (networkA.includes(id)) {
          group = 'A';
        } else if (networkB.includes(id)) {
          group = 'B';
        } else if (networkC.includes(id)) {
          group = 'C';
        } else {
          const neighbors = node.neighborhood('node');
          let belongsToA = false;
          let belongsToB = false;
          let belongsToC = false;

          neighbors.forEach(n => {
            const nid = n.id();
            if (networkA.includes(nid)) belongsToA = true;
            if (networkB.includes(nid)) belongsToB = true;
            if (networkC.includes(nid)) belongsToC = true;
          });

          if (belongsToA) group = 'A';
          else if (belongsToB) group = 'B';
          else if (belongsToC) group = 'C';
        }

        const center = centers[group];
        const angle = Math.random() * 2 * Math.PI;
        const radius = 40 + Math.random() * 70;
        const targetX = center.x + Math.cos(angle) * radius;
        const targetY = center.y + Math.sin(angle) * radius;

        node.position({ x: targetX, y: targetY });
      });

      cy.nodes().forEach(node => {
        const id = node.id();
        if (networkA.includes(id)) node.addClass('cluster-a');
        else if (networkB.includes(id)) node.addClass('cluster-b');
        else if (networkC.includes(id)) node.addClass('cluster-c');
      });

      cy.fit();
    }

    return () => {

      if (cyRef.current) {
        cyRef.current.destroy();
        cyRef.current = null;
      }
    };
  }, [loading, filterTypes, strengthFilter]);

  // Apply search query highlight
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;

    cy.elements().removeClass('highlighted');

    if (searchQuery.trim()) {
      const matchingNodes = cy.nodes().filter(node => 
        node.data('label').toLowerCase().includes(searchQuery.toLowerCase()) ||
        (node.data('alias') && node.data('alias').toLowerCase().includes(searchQuery.toLowerCase()))
      );

      matchingNodes.addClass('highlighted');
      if (matchingNodes.length > 0) {
        cy.animate({
          center: { eles: matchingNodes },
          zoom: 1.5,
          duration: 400
        });
      }
    }
  }, [searchQuery]);

  // Apply community cluster colors
  useEffect(() => {
    const cy = cyRef.current;
    if (!cy) return;

    cy.nodes().removeClass('cluster-a cluster-b cluster-c');

    if (clusterActive) {
      const networkA = ['acc_3', 'acc_11', 'acc_15', 'acc_21'];
      const networkB = ['acc_2', 'acc_8', 'acc_12', 'acc_16'];
      const networkC = ['acc_5', 'acc_4', 'acc_13', 'acc_17', 'acc_25'];

      cy.nodes().forEach(node => {
        const id = node.id();
        if (networkA.includes(id)) node.addClass('cluster-a');
        else if (networkB.includes(id)) node.addClass('cluster-b');
        else if (networkC.includes(id)) node.addClass('cluster-c');
      });
    }
  }, [clusterActive]);

  // Animate nodes to cluster coordinates on toggle
  const applyClusterLayout = (active: boolean) => {
    const cy = cyRef.current;
    if (!cy) return;

    if (active) {
      const centers = {
        A: { x: 200, y: 220 },
        B: { x: 500, y: 150 },
        C: { x: 800, y: 220 },
        Others: { x: 500, y: 440 }
      };

      const networkA = ['acc_3', 'acc_11', 'acc_15', 'acc_21'];
      const networkB = ['acc_2', 'acc_8', 'acc_12', 'acc_16'];
      const networkC = ['acc_5', 'acc_4', 'acc_13', 'acc_17', 'acc_25'];

      cy.nodes().forEach((node) => {
        const id = node.id();
        let group: 'A' | 'B' | 'C' | 'Others' = 'Others';

        if (networkA.includes(id)) {
          group = 'A';
        } else if (networkB.includes(id)) {
          group = 'B';
        } else if (networkC.includes(id)) {
          group = 'C';
        } else {
          const neighbors = node.neighborhood('node');
          let belongsToA = false;
          let belongsToB = false;
          let belongsToC = false;

          neighbors.forEach(n => {
            const nid = n.id();
            if (networkA.includes(nid)) belongsToA = true;
            if (networkB.includes(nid)) belongsToB = true;
            if (networkC.includes(nid)) belongsToC = true;
          });

          if (belongsToA) group = 'A';
          else if (belongsToB) group = 'B';
          else if (belongsToC) group = 'C';
        }

        const center = centers[group];
        const angle = Math.random() * 2 * Math.PI;
        const radius = 40 + Math.random() * 70;
        const targetX = center.x + Math.cos(angle) * radius;
        const targetY = center.y + Math.sin(angle) * radius;

        node.stop();
        node.animate({
          position: { x: targetX, y: targetY },
          duration: 1000
        });
      });
    } else {
      const layout = cy.layout({
        name: 'cose',
        fit: true,
        animate: true,
        animationDuration: 800
      } as any);
      layout.run();
    }
  };

  const handleToggleClusterView = () => {
    const nextState = !clusterActive;
    setClusterActive(nextState);
    applyClusterLayout(nextState);
  };

  // Path highlight solver between two nodes (A* shortest path)
  const handleSolvePath = () => {
    const cy = cyRef.current;
    if (!cy || !highlightSource || !highlightTarget) return;

    cy.elements().removeClass('highlighted');

    const sourceNode = cy.$(`#${highlightSource}`);
    const targetNode = cy.$(`#${highlightTarget}`);

    if (sourceNode.length && targetNode.length) {
      const pathResult = cy.elements().aStar({
        root: sourceNode,
        goal: targetNode,
        directed: false
      });

      if (pathResult.found) {
        pathResult.path.addClass('highlighted');
        
        cy.animate({
          fit: {
            eles: pathResult.path,
            padding: 50
          },
          duration: 600
        });
      } else {
        alert(isKn ? 'ನೋಡ್‌ಗಳ ನಡುವೆ ಯಾವುದೇ ಮಾರ್ಗ ಕಂಡುಬಂದಿಲ್ಲ.' : 'No relationship path found between selected nodes.');
      }
    }
  };

  const handleResetGraph = () => {
    const cy = cyRef.current;
    if (!cy) return;
    
    cy.elements().removeClass('highlighted dimmed connected-highlight');
    setHighlightSource('');
    setHighlightTarget('');
    setSearchQuery('');
    setClusterActive(false);
    cy.animate({
      fit: { eles: cy.elements(), padding: 30 },
      zoom: 1,
      duration: 500
    });
  };

  const toggleNodeType = (type: keyof typeof filterTypes) => {
    setFilterTypes(prev => ({
      ...prev,
      [type]: !prev[type]
    }));
  };

  // Compile detailed descriptions for slide-in drawer
  const renderSlideDetails = () => {
    if (!selectedNode) return null;

    const type = selectedNode.type;
    const isAccused = type === 'accused';
    const isCase = type === 'case';

    if (isAccused) {
      const details = db.getAccusedById(selectedNode.id);
      if (!details) return null;

      return (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-red-100 rounded-full flex items-center justify-center text-[#C8102E]">
              <ShieldAlert className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-neutral-800 text-sm">{details.name}</h4>
              <p className="text-xs text-neutral-400 font-semibold">Alias: {details.alias || 'None'}</p>
            </div>
          </div>

          <div className="border-t border-neutral-100 pt-3 space-y-2 text-xs">
            <div><strong>Age / Gender:</strong> {details.age} / {details.gender}</div>
            <div><strong>Risk Score:</strong> <span className="font-bold text-red-600">{details.risk_score}/100</span></div>
            <div><strong>Modus Operandi:</strong> <p className="mt-1 text-neutral-500 italic leading-relaxed">{isKn ? details.modus_operandi_kn : details.modus_operandi}</p></div>
            <div><strong>Address:</strong> <p className="mt-1 text-neutral-500">{details.address}</p></div>
          </div>

          <Link
            href={`/accused/${details.id}`}
            className="flex items-center justify-center gap-2 mt-6 w-full py-2.5 rounded-lg bg-[#C8102E] hover:bg-red-800 text-white font-bold text-xs shadow-sm transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span>{isKn ? 'ಸಂಪೂರ್ಣ ಪ್ರೊಫೈಲ್ ವೀಕ್ಷಿಸಿ' : 'View Full Offender Profile'}</span>
          </Link>
        </div>
      );
    }

    if (isCase) {
      const details = db.getCaseById(selectedNode.id);
      if (!details) return null;

      return (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-neutral-100 rounded-full flex items-center justify-center text-neutral-800">
              <Landmark className="w-6 h-6" />
            </div>
            <div>
              <h4 className="font-bold text-neutral-800 text-sm">{details.fir_number}</h4>
              <p className="text-[10px] bg-amber-50 text-amber-700 border border-amber-200 px-2 py-0.25 rounded font-extrabold uppercase inline-block mt-1">
                {details.status}
              </p>
            </div>
          </div>

          <div className="border-t border-neutral-100 pt-3 space-y-2 text-xs">
            <h5 className="font-bold text-neutral-800 mb-1">{isKn ? details.title_kn : details.title}</h5>
            <div><strong>Date Reported:</strong> {details.date_reported}</div>
            <div><strong>Crime Type:</strong> <span className="capitalize">{details.crime_type}</span></div>
            <div><strong>District / Station:</strong> {details.district} / {details.station}</div>
            <div><strong>Summary:</strong> <p className="mt-1 text-neutral-500 leading-relaxed line-clamp-4">{isKn ? details.description_kn : details.description}</p></div>
          </div>

          <Link
            href={`/cases/${details.id}`}
            className="flex items-center justify-center gap-2 mt-6 w-full py-2.5 rounded-lg bg-[#C8102E] hover:bg-red-800 text-white font-bold text-xs shadow-sm transition-colors"
          >
            <Eye className="w-4 h-4" />
            <span>{isKn ? 'ಪ್ರಕರಣದ ವಿವರಗಳನ್ನು ವೀಕ್ಷಿಸಿ' : 'View Full Case Dossier'}</span>
          </Link>
        </div>
      );
    }

    return (
      <div className="space-y-2 text-xs">
        <h4 className="font-bold text-neutral-800 text-sm mb-2">{selectedNode.label}</h4>
        <div><strong>Node Type:</strong> {selectedNode.type.toUpperCase()}</div>
        <p className="text-neutral-500 leading-relaxed mt-2">
          This is an administrative node mapping cases reported in the {selectedNode.label} division limit.
        </p>
      </div>
    );
  };

  return (
    <div className="h-[calc(100vh-80px)] flex relative overflow-hidden bg-neutral-50 rounded-2xl border border-neutral-200">
      
      {/* Controls panel (left sidebar within page) */}
      <div className="w-80 border-r border-neutral-250 bg-white p-5 flex flex-col gap-5 overflow-y-auto shrink-0 select-none">
        
        {/* Search */}
        <div className="space-y-1.5">
          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
            {isKn ? 'ಹುಡುಕಾಟ' : 'Search Node'}
          </label>
          <div className="relative">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder={t('searchNode')}
              className="w-full pl-9 pr-4 py-2 bg-neutral-50 focus:bg-white text-xs border border-neutral-300 rounded-lg focus:outline-none focus:ring-1 focus:ring-[#C8102E] transition animate-all duration-200"
            />
            <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-neutral-400" />
          </div>
        </div>

        {/* Filter Node Types */}
        <div className="space-y-2">
          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
            {t('filterNodeType')}
          </label>
          <div className="space-y-1.5 text-xs text-neutral-600 font-semibold">
            <label className="flex items-center gap-2 cursor-pointer hover:text-neutral-900">
              <input type="checkbox" checked={filterTypes.accused} onChange={() => toggleNodeType('accused')} className="rounded border-neutral-300 text-[#C8102E] focus:ring-[#C8102E]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#C8102E] shrink-0" />
              <span>{isKn ? 'ಆರೋಪಿಗಳು' : 'Accused'}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer hover:text-neutral-900">
              <input type="checkbox" checked={filterTypes.victim} onChange={() => toggleNodeType('victim')} className="rounded border-neutral-300 text-[#C8102E] focus:ring-[#C8102E]" />
              <span className="w-2.5 h-2.5 rounded-full bg-[#3B82F6] shrink-0" />
              <span>{isKn ? 'ಸಂತ್ರಸ್ತರು' : 'Victims'}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer hover:text-neutral-900">
              <input type="checkbox" checked={filterTypes.case} onChange={() => toggleNodeType('case')} className="rounded border-neutral-300 text-[#C8102E] focus:ring-[#C8102E]" />
              <span className="w-2.5 h-2.5 bg-[#1A1A1A] shrink-0 rounded-sm" />
              <span>{isKn ? 'ಪ್ರಕರಣಗಳು' : 'Cases'}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer hover:text-neutral-900">
              <input type="checkbox" checked={filterTypes.location} onChange={() => toggleNodeType('location')} className="rounded border-neutral-300 text-[#C8102E] focus:ring-[#C8102E]" />
              <span className="w-2.5 h-2.5 bg-[#10B981] rotate-45 shrink-0 rounded-sm" />
              <span>{isKn ? 'ಸ್ಥಳಗಳು' : 'Locations'}</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer hover:text-neutral-900">
              <input type="checkbox" checked={filterTypes.financial} onChange={() => toggleNodeType('financial')} className="rounded border-neutral-300 text-[#C8102E] focus:ring-[#C8102E]" />
              <span className="w-2.5 h-2.5 bg-[#D97706] rotate-45 shrink-0" />
              <span>{isKn ? 'ಹಣಕಾಸು ಖಾತೆಗಳು' : 'Financial Accounts'}</span>
            </label>
          </div>
        </div>

        {/* Filter Relationship Strength */}
        <div className="space-y-1.5 border-t border-neutral-100 pt-4">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
              {isKn ? 'ಸಂಬಂಧದ ತೀವ್ರತೆ' : 'Edge Strength'}
            </label>
            <span className="text-[10px] font-extrabold text-[#C8102E]">
              &ge; {strengthFilter}
            </span>
          </div>
          <input
            type="range"
            min="1"
            max="10"
            value={strengthFilter}
            onChange={(e) => setStrengthFilter(Number(e.target.value))}
            className="w-full h-1.5 bg-neutral-200 rounded-lg appearance-none cursor-pointer accent-[#C8102E]"
          />
        </div>

        {/* Highlight Path between 2 Nodes */}
        <div className="space-y-2 border-t border-neutral-100 pt-4">
          <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider block">
            {t('highlightPath')}
          </label>
          <div className="space-y-1.5">
            <select
              value={highlightSource}
              onChange={(e) => setHighlightSource(e.target.value)}
              className="w-full p-2 bg-neutral-50 border border-neutral-300 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#C8102E]"
            >
              <option value="">{isKn ? '-- ಮೂಲ ಆರೋಪಿ --' : '-- Source Suspect --'}</option>
              {db.getAccused().map(a => (
                <option key={a.id} value={a.id}>{a.alias || a.name}</option>
              ))}
            </select>
            <select
              value={highlightTarget}
              onChange={(e) => setHighlightTarget(e.target.value)}
              className="w-full p-2 bg-neutral-50 border border-neutral-300 rounded-lg text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-[#C8102E]"
            >
              <option value="">{isKn ? '-- ಗುರಿ ಪ್ರಕರಣ/ಆರೋಪಿ --' : '-- Target Suspect/Case --'}</option>
              <optgroup label="ACCUSED">
                {db.getAccused().map(a => (
                  <option key={a.id} value={a.id}>{a.alias || a.name}</option>
                ))}
              </optgroup>
              <optgroup label="CASES">
                {db.getCases().slice(0, 15).map(c => (
                  <option key={c.id} value={c.id}>{c.fir_number}</option>
                ))}
              </optgroup>
            </select>
            <button
              onClick={handleSolvePath}
              className="w-full py-2 bg-[#C8102E] text-white font-bold text-xs rounded-lg hover:bg-red-800 transition shadow-sm cursor-pointer"
            >
              Solve Linkage Path
            </button>

          </div>
        </div>

        {/* Cluster / Gang Detection */}
        <div className="space-y-2 border-t border-neutral-100 pt-4">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-bold text-neutral-400 uppercase tracking-wider">
              {isKn ? 'ಗುಂಪು ನೋಟ' : 'Cluster View'}
            </label>
            <button
              onClick={handleToggleClusterView}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition shadow-sm border ${
                clusterActive 
                  ? 'bg-[#C8102E] text-white border-[#C8102E]' 
                  : 'bg-white text-neutral-600 border-neutral-300 hover:bg-neutral-50'
              }`}
            >
              {clusterActive ? 'Active' : 'Disabled'}
            </button>
          </div>
          <p className="text-[9px] text-neutral-400 leading-relaxed font-semibold">
            Animate nodes into their respective criminal gang networks and color-code them.
          </p>
        </div>

        {/* Reset Actions */}
        <button
          onClick={handleResetGraph}
          className="flex items-center justify-center gap-1.5 mt-auto py-2 bg-white border border-neutral-300 hover:bg-neutral-50 text-neutral-600 hover:text-neutral-800 font-bold text-xs rounded-lg transition"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>{t('resetView')}</span>
        </button>
      </div>

      {/* Center Graph Canvas */}
      <div className="flex-1 h-full relative bg-[#F8FAFC]">
        {loading ? (
          <div className="absolute inset-0 flex flex-col gap-4 p-6 bg-red-50/20 animate-pulse z-10">
            <div className="h-8 bg-red-100/50 rounded w-1/4"></div>
            <div className="flex-1 bg-red-50/10 rounded-xl relative flex flex-col items-center justify-center border border-red-100/30">
              <span className="text-xs text-red-750 font-extrabold tracking-wide uppercase select-none">Compiling criminal network nodes...</span>
            </div>
          </div>
        ) : (

          <>
            <div ref={containerRef} className="w-full h-full" />
            
            {/* Cluster Legend in Top-Right */}
            <div className="absolute top-4 right-4 z-10 bg-white/95 p-3 rounded-xl border border-neutral-200 shadow-md select-none text-[10px] font-bold text-neutral-600 space-y-1.5 w-48 pointer-events-auto">
              <div className="text-[9px] uppercase tracking-wider text-neutral-450 font-black border-b pb-1 mb-1">
                Criminal Syndicates
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C8102E] shrink-0" />
                <span>Bengaluru Cyber Gang</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#7C3AED] shrink-0" />
                <span>Hubballi Organized Crime</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#059669] shrink-0" />
                <span>Mangaluru Trafficking Ring</span>
              </div>
            </div>

            {/* Hover Tooltip Card */}
            {hoveredNode && (
              <div 
                className="absolute z-20 bg-neutral-900/95 text-white p-3 rounded-lg shadow-md border border-neutral-800 text-[10px] pointer-events-none select-none flex flex-col gap-1 w-44"
                style={{
                  left: `${tooltipPos.x}px`,
                  top: `${tooltipPos.y}px`,
                  transform: 'translate(-50%, -100%)',
                }}
              >
                <div className="font-extrabold text-neutral-100 truncate">{hoveredNode.label}</div>
                <div className="flex items-center justify-between text-neutral-400 font-semibold border-t border-neutral-800 pt-1 mt-1">
                  <span>Type: <span className="capitalize text-neutral-200">{hoveredNode.type}</span></span>
                  {hoveredNode.type === 'accused' && (
                    <span className="text-red-500 font-extrabold">Risk: {hoveredNode.risk_score}</span>
                  )}
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Right Drawer Slide-In (Node details) */}
      {slideOpen && selectedNode && (
        <div className="absolute right-0 top-0 h-full w-80 bg-white border-l border-neutral-250 shadow-2xl z-10 p-5 flex flex-col animate-in slide-in-from-right duration-250">
          <div className="flex items-center justify-between border-b border-neutral-100 pb-3 mb-4 select-none">
            <span className="text-[10px] font-extrabold text-neutral-400 uppercase tracking-wider">
              {t('entityDetails')}
            </span>
            <button 
              onClick={() => setSlideOpen(false)}
              className="p-1 rounded hover:bg-neutral-100 text-neutral-400 hover:text-neutral-600 transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
          <div className="flex-1 overflow-y-auto">
            {renderSlideDetails()}
          </div>
        </div>
      )}

    </div>
  );
};
export default NetworkGraph;
